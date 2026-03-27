import csv
import json
import os
from datetime import datetime
from typing import Any

from jinja2 import Environment, FileSystemLoader

from .analyzer import RepoStats

class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj: Any) -> Any:
        if isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)

class Exporter:
    """Handles exporting analysis results to various formats."""

    def export_json(self, stats: RepoStats, output_path: str) -> None:
        """
        Export statistics to a JSON file.

        Args:
            stats: The RepoStats object.
            output_path: Path to the output file.
        """
        data = stats.to_dict()
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, cls=DateTimeEncoder, indent=2)

    def export_csv(self, stats: RepoStats, output_path: str) -> None:
        """
        Export author statistics to a CSV file.

        Note: Currently only exports author statistics. File churn and other metrics
        are not suitable for a single CSV table with authors.

        Args:
            stats: The RepoStats object.
            output_path: Path to the output file.
        """
        with open(output_path, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(['Name', 'Email', 'Commits', 'Additions', 'Deletions', 'First Commit', 'Last Commit'])

            # Sort by commits descending
            sorted_authors = sorted(stats.authors.values(), key=lambda x: x.commits, reverse=True)

            for author in sorted_authors:
                writer.writerow([
                    author.name,
                    author.email,
                    author.commits,
                    author.additions,
                    author.deletions,
                    author.first_commit.isoformat(),
                    author.last_commit.isoformat()
                ])

    def export_html(self, stats: RepoStats, output_path: str) -> None:
        """
        Export statistics to an HTML report.

        Args:
            stats: The RepoStats object.
            output_path: Path to the output file.
        """
        # Determine templates directory relative to this file
        current_dir = os.path.dirname(os.path.abspath(__file__))
        template_dir = os.path.join(current_dir, 'templates')

        env = Environment(loader=FileSystemLoader(template_dir))
        template = env.get_template("report.html")

        html_content = template.render(
            stats=stats,
            generated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        )

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(html_content)
