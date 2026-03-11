from typing import Any, Dict, List, Optional, Tuple

import duckdb


class CSVManager:
    def __init__(self, db_path: str = ":memory:"):
        self.con = duckdb.connect(db_path)
        self.table_name = "current_data"
        self.file_path: Optional[str] = None
        self.columns: List[str] = []

    def load_csv(self, file_path: str) -> None:
        """
        Load a CSV file into the database.
        Adds a _row_id column for stable sorting and updates.
        """
        self.file_path = file_path
        try:
            # Drop if exists
            self.con.execute(f"DROP TABLE IF EXISTS {self.table_name}")

            # Load data. We let DuckDB infer types for better stats.
            # We add a row_number to track identity.
            self.con.execute(f"""
                CREATE TABLE {self.table_name} AS
                SELECT row_number() OVER () as _row_id, *
                FROM read_csv_auto('{file_path}', header=True)
            """)

            # Get columns (excluding _row_id)
            # DESCRIBE returns column_name, column_type, null, key, default, extra
            schema = self.con.execute(f"DESCRIBE {self.table_name}").fetchall()
            self.columns = [row[0] for row in schema if row[0] != "_row_id"]

        except Exception as e:
            raise RuntimeError(f"Failed to load CSV: {e}")

    def get_columns(self) -> List[str]:
        return self.columns

    def query_data(
        self,
        limit: int = 100,
        offset: int = 0,
        sort_col: Optional[str] = None,
        sort_asc: bool = True,
        filter_expr: Optional[str] = None,
    ) -> List[Tuple[Any, ...]]:
        """
        Query data with pagination, sorting, and filtering.
        Returns a list of tuples. The first element of each tuple is _row_id.
        """

        query = f"SELECT * FROM {self.table_name}"
        params: List[Any] = []

        if filter_expr:
            try:
                query += f" WHERE {filter_expr}"
            except Exception:
                pass

        if sort_col:
            if sort_col in self.columns or sort_col == "_row_id":
                direction = "ASC" if sort_asc else "DESC"
                query += f" ORDER BY {sort_col} {direction}"
        else:
            query += " ORDER BY _row_id ASC"

        query += " LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        try:
            res = self.con.execute(query, params).fetchall()
            return res
        except duckdb.ParserException as e:
            raise ValueError(f"Invalid filter syntax: {e}")
        except Exception as e:
            raise RuntimeError(f"Query failed: {e}")

    def get_total_count(self, filter_expr: Optional[str] = None) -> int:
        """Get total rows matching the filter."""
        query = f"SELECT COUNT(*) FROM {self.table_name}"
        if filter_expr:
            query += f" WHERE {filter_expr}"
        try:
            res = self.con.execute(query).fetchone()
            if res:
                return int(res[0])
            return 0
        except Exception:
            return 0

    def update_cell(self, row_id: int, col_name: str, new_value: str) -> None:
        """Update a single cell."""
        if col_name not in self.columns:
            raise ValueError(f"Column {col_name} does not exist")

        query = f"UPDATE {self.table_name} SET {col_name} = ? WHERE _row_id = ?"
        try:
            self.con.execute(query, [new_value, row_id])
        except Exception as e:
            raise ValueError(f"Update failed (type mismatch?): {e}")

    def get_stats(self) -> Dict[str, Dict[str, Any]]:
        """
        Calculate stats for all columns.
        Returns dict: {col_name: {'nulls': int, 'mean': float|None, ...}}
        """
        stats = {}
        for col in self.columns:
            col_stats: Dict[str, Any] = {}
            try:
                # Null count
                null_res = self.con.execute(
                    f"SELECT COUNT(*) FROM {self.table_name} WHERE {col} IS NULL"
                ).fetchone()
                col_stats["nulls"] = int(null_res[0]) if null_res else 0

                # Try numeric stats (safe cast)
                type_res = self.con.execute(
                    f"SELECT data_type FROM information_schema.columns "
                    f"WHERE table_name = '{self.table_name}' AND column_name = '{col}'"
                ).fetchone()

                col_type = str(type_res[0]) if type_res else ""

                if col_type in [
                    "INTEGER",
                    "BIGINT",
                    "DOUBLE",
                    "FLOAT",
                    "DECIMAL",
                    "REAL",
                    "SMALLINT",
                    "TINYINT",
                    "HUGEINT",
                ]:
                    res = self.con.execute(f"""
                        SELECT
                            AVG({col}),
                            MEDIAN({col}),
                            MIN({col}),
                            MAX({col})
                        FROM {self.table_name}
                    """).fetchone()
                    if res:
                        col_stats["mean"] = (
                            float(res[0]) if res[0] is not None else None
                        )
                        col_stats["median"] = (
                            float(res[1]) if res[1] is not None else None
                        )
                        col_stats["min"] = res[2]
                        col_stats["max"] = res[3]
            except Exception:
                pass

            stats[col] = col_stats
        return stats

    def export_csv(self, output_path: str) -> None:
        """Export the current state to a CSV file."""
        cols = ", ".join(self.columns)
        try:
            query = (
                f"COPY (SELECT {cols} FROM {self.table_name} ORDER BY _row_id) "
                f"TO '{output_path}' (HEADER, DELIMITER ',')"
            )
            self.con.execute(query)
        except Exception as e:
            raise RuntimeError(f"Export failed: {e}")

    def close(self) -> None:
        self.con.close()
