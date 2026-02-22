from git_history_exporter.exporter import Exporter
from git_history_exporter.analyzer import RepoStats, AuthorStats
from collections import Counter
import os
import json
import pytest

def test_export_json(tmp_path):
    stats = RepoStats()
    stats.authors["a@b.com"] = AuthorStats("A", "a@b.com", commits=1)

    exporter = Exporter()
    out_file = tmp_path / "report.json"
    exporter.export_json(stats, str(out_file))

    assert out_file.exists()
    with open(out_file) as f:
        data = json.load(f)
    assert data["total_commits"] == 0
    assert data["authors"]["a@b.com"]["name"] == "A"

def test_export_csv(tmp_path):
    stats = RepoStats()
    stats.authors["a@b.com"] = AuthorStats("A", "a@b.com", commits=1)

    exporter = Exporter()
    out_file = tmp_path / "report.csv"
    exporter.export_csv(stats, str(out_file))

    assert out_file.exists()
    with open(out_file) as f:
        content = f.read()
    assert "Name,Email,Commits" in content
    assert "A,a@b.com,1" in content

def test_export_html(tmp_path):
    stats = RepoStats()
    stats.authors["a@b.com"] = AuthorStats("A", "a@b.com", commits=1)

    exporter = Exporter()
    out_file = tmp_path / "report.html"
    exporter.export_html(stats, str(out_file))

    assert out_file.exists()
    with open(out_file) as f:
        content = f.read()
    assert "Git History Analysis Report" in content
    assert "A" in content
