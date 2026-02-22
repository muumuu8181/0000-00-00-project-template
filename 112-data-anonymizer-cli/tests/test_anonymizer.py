import pandas as pd

from src.anonymizer import Anonymizer
from src.config import AnonymizerConfig, Rule


def test_anonymize_drop():
    df = pd.DataFrame({"name": ["Alice", "Bob"], "salary": [100, 200]})
    config = AnonymizerConfig(rules=[Rule(column="salary", action="drop")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert "salary" not in result.columns
    assert "name" in result.columns


def test_anonymize_mask_email():
    df = pd.DataFrame({"email": ["alice@example.com", "bob@example.com"]})
    config = AnonymizerConfig(rules=[Rule(column="email", action="mask_email")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert result["email"][0] == "a****@example.com"
    assert result["email"][1] == "b**@example.com"


def test_anonymize_hash():
    df = pd.DataFrame({"id": ["1", "2"]})
    config = AnonymizerConfig(rules=[Rule(column="id", action="hash")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    # sha256("1")
    assert (
        result["id"][0]
        == "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
    )


def test_anonymize_fake_phone():
    df = pd.DataFrame({"phone": ["123", "456"]})
    config = AnonymizerConfig(rules=[Rule(column="phone", action="fake_phone")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert result["phone"][0] != "123"
    assert len(result["phone"][0]) > 0


def test_anonymize_fake_name():
    df = pd.DataFrame({"name": ["Alice", "Bob"]})
    config = AnonymizerConfig(rules=[Rule(column="name", action="fake_name")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert result["name"][0] != "Alice"
    assert len(result["name"][0]) > 0


def test_anonymize_replace():
    df = pd.DataFrame({"address": ["NY", "LA"]})
    config = AnonymizerConfig(
        rules=[Rule(column="address", action="replace", value="REDACTED")]
    )
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert result["address"][0] == "REDACTED"
    assert result["address"][1] == "REDACTED"


def test_anonymize_missing_column():
    df = pd.DataFrame({"name": ["Alice"]})
    config = AnonymizerConfig(rules=[Rule(column="missing", action="drop")])
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert "name" in result.columns
    # Should not crash


def test_anonymize_multiple_actions():
    df = pd.DataFrame(
        {"email": ["alice@example.com"], "name": ["Alice"], "salary": [100]}
    )
    config = AnonymizerConfig(
        rules=[
            Rule(column="email", action="mask_email"),
            Rule(column="salary", action="drop"),
            Rule(column="name", action="fake_name"),
        ]
    )
    anonymizer = Anonymizer(config)
    result = anonymizer.anonymize(df)
    assert "salary" not in result.columns
    assert result["email"][0] == "a****@example.com"
    assert result["name"][0] != "Alice"
