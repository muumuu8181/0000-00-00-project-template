import pytest


def test_init(pvc):
    assert pvc._get_head_branch() == "main"


def test_commit(pvc):
    hash1 = pvc.commit("First", "Hello")
    assert hash1 is not None
    assert len(hash1) == 64

    logs = pvc.get_log()
    assert len(logs) == 1
    assert logs[0]["hash"] == hash1
    assert logs[0]["message"] == "First"
    assert logs[0]["prompt_text"] == "Hello"


def test_branch_and_checkout(pvc):
    pvc.commit("Init", "v1")
    pvc.create_branch("feature")
    pvc.checkout("feature")
    assert pvc._get_head_branch() == "feature"

    pvc.commit("Feature", "v2")
    logs = pvc.get_log()
    assert logs[0]["message"] == "Feature"
    assert logs[1]["message"] == "Init"

    pvc.checkout("main")
    logs_main = pvc.get_log()
    assert len(logs_main) == 1
    assert logs_main[0]["message"] == "Init"


def test_diff(pvc):
    pvc.commit("Init", "Line 1\nLine 2")
    pvc.create_branch("feature")
    pvc.checkout("feature")
    pvc.commit("Change", "Line 1\nLine 2 changed")

    diff = pvc.diff("main", "feature")
    assert "Line 2" in diff
    assert "Line 2 changed" in diff


def test_invalid_branch(pvc):
    with pytest.raises(ValueError):
        pvc.checkout("non-existent")


def test_create_existing_branch(pvc):
    pvc.commit("Init", "v1")
    pvc.create_branch("feature")
    with pytest.raises(ValueError):
        pvc.create_branch("feature")


def test_tag(pvc):
    pvc.commit("Init", "v1")
    pvc.create_tag("v1.0")

    pvc.commit("Update", "v2")

    pvc.checkout("v1.0")
    # HEAD should be detached at commit 1
    logs = pvc.get_log()
    assert logs[0]["message"] == "Init"
    assert len(logs) == 1
