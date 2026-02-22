from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import duckdb
import pandas as pd


@dataclass
class DiffResult:
    added: pd.DataFrame
    removed: pd.DataFrame
    changed: pd.DataFrame
    fuzzy: pd.DataFrame
    schema: List[str]
    stats: Dict[str, int] = field(default_factory=dict)

class CsvLoader:
    def __init__(self, conn: duckdb.DuckDBPyConnection):
        self.conn = conn

    def load_csv(self, path: Path, table_name: str) -> List[str]:
        """Loads a CSV file into a DuckDB table and returns the column names."""
        if not path.exists():
            raise FileNotFoundError(f"File not found: {path}")

        path_str = str(path).replace("'", "''")
        # Determine columns first to handle potential schema mismatches
        # or just to know them. We use read_csv_auto to create the table
        self.conn.execute(
            f"CREATE OR REPLACE TABLE {table_name} "
            f"AS SELECT * FROM read_csv_auto('{path_str}')"
        )

        # Get schema
        schema_info = self.conn.execute(f"PRAGMA table_info('{table_name}')").fetchall()
        columns = [col[1] for col in schema_info]
        return columns

class DiffEngine:
    def __init__(self, conn: duckdb.DuckDBPyConnection):
        self.conn = conn

    def compute_diff(
        self,
        table1: str,
        table2: str,
        key_col: str,
        columns: Optional[List[str]] = None,
        fuzzy_threshold: float = 0.0
    ) -> DiffResult:
        """
        Computes the difference between two tables based on a key column.

        Args:
            table1: Name of the first table (base).
            table2: Name of the second table (comparison).
            key_col: The primary key column to match rows.
            columns: List of columns to compare. If None, uses all common columns.
            fuzzy_threshold: Threshold for fuzzy matching (0.0 to 1.0).
                             0.0 means disabled.
        """

        # 1. Validation and Setup
        t1_cols = [
            c[1] for c in self.conn.execute(f"PRAGMA table_info('{table1}')").fetchall()
        ]
        t2_cols = [
            c[1] for c in self.conn.execute(f"PRAGMA table_info('{table2}')").fetchall()
        ]

        if key_col not in t1_cols or key_col not in t2_cols:
            raise ValueError(f"Key column '{key_col}' not found in one or both tables.")

        common_cols = [c for c in t1_cols if c in t2_cols]
        if columns:
            # Validate user requested columns
            missing = [c for c in columns if c not in common_cols]
            if missing:
                raise ValueError(
                    f"Requested columns not found in both tables: {missing}"
                )
            target_cols = columns
        else:
            target_cols = common_cols

        # Ensure key_col is in target_cols for reference
        if key_col not in target_cols:
            target_cols.append(key_col)

        # Prepare quoted column names for SQL safety
        key_col_quoted = f'"{key_col}"'
        # Helper to get comma-separated columns prefixed with alias
        def get_cols_with_alias(alias: str) -> str:
            return ", ".join([f'{alias}."{c}"' for c in target_cols])

        # 2. Exact Matching

        # Added: In t2 but not t1 (by key)
        # Using LEFT JOIN checking for NULL on right side (safer than NOT IN for NULLs)
        cols_t2 = get_cols_with_alias("t2")
        added_df = self.conn.execute(f"""
            SELECT {cols_t2}
            FROM {table2} t2
            LEFT JOIN {table1} t1 ON t2.{key_col_quoted} = t1.{key_col_quoted}
            WHERE t1.{key_col_quoted} IS NULL
        """).df()

        # Removed: In t1 but not t2 (by key)
        cols_t1 = get_cols_with_alias("t1")
        removed_df = self.conn.execute(f"""
            SELECT {cols_t1}
            FROM {table1} t1
            LEFT JOIN {table2} t2 ON t1.{key_col_quoted} = t2.{key_col_quoted}
            WHERE t2.{key_col_quoted} IS NULL
        """).df()

        # Changed: In both, but values differ
        # We join on key and compare other columns
        compare_cols = [c for c in target_cols if c != key_col]

        if not compare_cols:
            # If only key is selected, there are no "changes", only add/remove
            changed_df = pd.DataFrame(columns=target_cols)
        else:
            conditions = []
            for col in compare_cols:
                # Handle NULLs safely using IS DISTINCT FROM logic
                conditions.append(f't1."{col}" IS DISTINCT FROM t2."{col}"')

            where_clause = " OR ".join(conditions)

            # For changed rows, we usually report the "new" state (from t2)
            cols_t2 = get_cols_with_alias("t2")

            changed_df = self.conn.execute(f"""
                SELECT {cols_t2}
                FROM {table1} t1
                JOIN {table2} t2 ON t1.{key_col_quoted} = t2.{key_col_quoted}
                WHERE {where_clause}
            """).df()

        # 3. Fuzzy Matching
        fuzzy_df = pd.DataFrame()

        if fuzzy_threshold > 0.0 and not added_df.empty and not removed_df.empty:
            fuzzy_df, matched_added, matched_removed = self._find_fuzzy_matches(
                added_df, removed_df, key_col, target_cols, fuzzy_threshold
            )

            # Filter out matched rows from added and removed
            if not fuzzy_df.empty:
                added_df = added_df[~added_df[key_col].isin(matched_added)]
                removed_df = removed_df[~removed_df[key_col].isin(matched_removed)]

        return DiffResult(
            added=added_df,
            removed=removed_df,
            changed=changed_df,
            fuzzy=fuzzy_df,
            schema=target_cols,
            stats={
                "added": len(added_df),
                "removed": len(removed_df),
                "changed": len(changed_df),
                "fuzzy": len(fuzzy_df)
            }
        )

    def _find_fuzzy_matches(
        self,
        added_df: pd.DataFrame,
        removed_df: pd.DataFrame,
        key_col: str,
        cols: List[str],
        threshold: float
    ) -> Tuple[pd.DataFrame, List[Any], List[Any]]:
        """
        Finds fuzzy matches between added (new) and removed (old) rows.
        Returns (fuzzy_df, list of new_keys matched, list of old_keys matched).
        """
        # Register temporary tables
        self.conn.register("temp_added", added_df)
        self.conn.register("temp_removed", removed_df)

        key_col_quoted = f'"{key_col}"'

        # Perform fuzzy matching using Jaro-Winkler similarity on the key column
        # We find pairs where similarity > threshold
        # We cast keys to VARCHAR to ensure string functions work
        # (e.g., if keys are ints)
        query = f"""
            SELECT
                r.{key_col_quoted} as old_key,
                a.{key_col_quoted} as new_key,
                jaro_winkler_similarity(
                    CAST(r.{key_col_quoted} AS VARCHAR),
                    CAST(a.{key_col_quoted} AS VARCHAR)
                ) as similarity,
                a.*
            FROM temp_added a, temp_removed r
            WHERE jaro_winkler_similarity(
                CAST(r.{key_col_quoted} AS VARCHAR),
                CAST(a.{key_col_quoted} AS VARCHAR)
            ) >= {threshold}
            ORDER BY similarity DESC
        """

        try:
            matches = self.conn.execute(query).df()
        except Exception as e:
            # Fallback or empty if something goes wrong (e.g. strict type issue)
            print(f"Warning: Fuzzy match query failed: {e}")
            matches = pd.DataFrame()

        self.conn.unregister("temp_added")
        self.conn.unregister("temp_removed")

        if matches.empty:
            return pd.DataFrame(), [], []

        # Deduplicate matches: best match per new_key, then per old_key
        # We want 1-to-1 mapping ideally.
        # Simple greedy strategy: take highest similarity pairs first.

        # Matches are already sorted by similarity DESC
        final_matches = []
        seen_new = set()
        seen_old = set()

        for _, row in matches.iterrows():
            nk = row['new_key']
            ok = row['old_key']

            if nk not in seen_new and ok not in seen_old:
                final_matches.append(row)
                seen_new.add(nk)
                seen_old.add(ok)

        if not final_matches:
            return pd.DataFrame(), [], []

        fuzzy_df = pd.DataFrame(final_matches)

        # Cleanup columns: 'old_key', 'new_key', 'similarity', and cols from 'a'
        return fuzzy_df, list(seen_new), list(seen_old)
