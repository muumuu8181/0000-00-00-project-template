import json
from datetime import datetime
from pathlib import Path
from typing import Dict, List

from jinja2 import Environment, FileSystemLoader

from .models import LogEntry


class LogExporter:
    """Handles exporting logs to various formats."""

    @staticmethod
    def export_json(entries: List[LogEntry], filepath: str) -> None:
        """Export logs to a JSON file."""
        data = []
        for e in entries:
            d = e.to_dict()
            d["timestamp"] = (
                d["timestamp"].isoformat()
                if isinstance(d["timestamp"], datetime)
                else str(d["timestamp"])
            )
            data.append(d)

        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(data, f, default=str, indent=2)

    @staticmethod
    def export_html(entries: List[LogEntry], filepath: str) -> None:
        """Export logs to an HTML report."""
        # Locate templates directory relative to this file
        current_dir = Path(__file__).parent
        template_dir = current_dir / "templates"

        if not template_dir.exists():
            # Fallback for installed package structure logic if needed
            raise FileNotFoundError(f"Template directory not found at {template_dir}")

        env = Environment(loader=FileSystemLoader(str(template_dir)))
        template = env.get_template("report.html")

        # Group logs by trace_id for better visualization
        grouped_logs: Dict[str, List[LogEntry]] = {}
        no_trace_logs: List[LogEntry] = []

        for entry in entries:
            if entry.trace_id:
                if entry.trace_id not in grouped_logs:
                    grouped_logs[entry.trace_id] = []
                grouped_logs[entry.trace_id].append(entry)
            else:
                no_trace_logs.append(entry)

        # Calculate statistics
        level_counts: Dict[str, int] = {}
        for e in entries:
            level_counts[e.level] = level_counts.get(e.level, 0) + 1

        stats = {
            "total_logs": len(entries),
            "total_traces": len(grouped_logs),
            "sources": sorted(list(set(e.source for e in entries))),
            "levels": level_counts,
        }

        html_content = template.render(
            grouped_logs=grouped_logs,
            no_trace_logs=no_trace_logs,
            stats=stats,
            generated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        )

        with open(filepath, "w", encoding="utf-8") as f:
            f.write(html_content)
