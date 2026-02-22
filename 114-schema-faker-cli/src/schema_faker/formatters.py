import csv
import io
import json
from typing import Any


def format_json(data: Any) -> str:
    """
    Format data as a JSON string.
    """
    return json.dumps(data, indent=2, default=str)


def format_csv(data: Any) -> str:
    """
    Format data as CSV.
    Handles list of objects or single object.
    Complex nested structures are JSON serialized.
    """
    if not isinstance(data, list):
        data = [data]

    if not data:
        return ""

    # Check if the first item is a dictionary to determine mode
    if isinstance(data[0], dict):
        # Collect all keys from all items to ensure consistent columns
        keys: set[str] = set()
        for item in data:
            if isinstance(item, dict):
                keys.update(item.keys())

        if not keys:
            return ""

        header = sorted(list(keys))

        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=header)
        writer.writeheader()

        for item in data:
            if isinstance(item, dict):
                row = {}
                for k in header:
                    val = item.get(k)
                    if isinstance(val, (dict, list)):
                        row[k] = json.dumps(val)
                    elif val is None:
                        row[k] = ""
                    else:
                        row[k] = val
                writer.writerow(row)
        return output.getvalue()

    else:
        # Handle list of primitives (e.g., list of strings)
        output = io.StringIO()
        prim_writer = csv.writer(output)
        prim_writer.writerow(["value"])
        for item in data:
            prim_writer.writerow([item])
        return output.getvalue()


def format_sql(data: Any, table_name: str = "generated_data") -> str:
    """
    Format data as SQL INSERT statements.
    """
    if not isinstance(data, list):
        data = [data]

    if not data:
        return ""

    if isinstance(data[0], dict):
        # Collect keys for columns
        keys: set[str] = set()
        for item in data:
            if isinstance(item, dict):
                keys.update(item.keys())

        columns = sorted(list(keys))
        if not columns:
            return ""

        col_str = ", ".join(columns)
        statements = []

        for item in data:
            if not isinstance(item, dict):
                continue

            values = []
            for col in columns:
                val = item.get(col)
                if val is None:
                    values.append("NULL")
                elif isinstance(val, bool):
                    values.append("TRUE" if val else "FALSE")
                elif isinstance(val, (int, float)):
                    values.append(str(val))
                elif isinstance(val, (dict, list)):
                    # JSON stringify and escape quotes
                    json_val = json.dumps(val)
                    escaped_val = json_val.replace("'", "''")
                    values.append(f"'{escaped_val}'")
                else:
                    # String, Date, etc.
                    str_val = str(val).replace("'", "''")
                    values.append(f"'{str_val}'")

            val_str = ", ".join(values)
            statements.append(
                f"INSERT INTO {table_name} ({col_str}) VALUES ({val_str});"
            )

        return "\n".join(statements)

    else:
        # Primitives
        statements = []
        for item in data:
            if item is None:
                val = "NULL"
            elif isinstance(item, bool):
                val = "TRUE" if item else "FALSE"
            elif isinstance(item, (int, float)):
                val = str(item)
            else:
                str_val = str(item).replace("'", "''")
                val = f"'{str_val}'"

            statements.append(f"INSERT INTO {table_name} (value) VALUES ({val});")

        return "\n".join(statements)
