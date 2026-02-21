import json
from unittest.mock import MagicMock

from src.cli import cmd_batch, cmd_evaluate, cmd_history
from src.models import EvaluationRequest, EvaluationResult


def test_cmd_evaluate(mocker, temp_db):
    # Mock Evaluator class in cli module
    mock_eval_cls = mocker.patch("src.cli.Evaluator")
    mock_evaluator_instance = mock_eval_cls.return_value

    # Mock evaluate return value
    req = EvaluationRequest(input_text="in", response_text="res", rubric=[])
    res = EvaluationResult(request=req, scores=[], overall_score=5.0)
    mock_evaluator_instance.evaluate.return_value = res

    # Mock DB in CLI to use temp_db
    mocker.patch("src.cli.db", temp_db)

    # Mock args
    args = MagicMock()
    args.input = "in"
    args.response = "res"
    args.model = "mod"

    cmd_evaluate(args)

    assert len(temp_db.get_evaluations()) == 1
    stored = temp_db.get_evaluations()[0]
    assert stored.overall_score == 5.0


def test_cmd_history(mocker, temp_db):
    # Mock DB in CLI
    mocker.patch("src.cli.db", temp_db)

    # Seed DB
    req = EvaluationRequest(input_text="in", response_text="res", rubric=[])
    res = EvaluationResult(request=req, scores=[], overall_score=4.0)
    temp_db.add_evaluation(res)

    args = MagicMock()
    args.limit = 10

    # Just run it to ensure no exceptions
    cmd_history(args)


def test_cmd_batch(mocker, temp_db):
    # Mock Evaluator class in cli module
    mock_eval_cls = mocker.patch("src.cli.Evaluator")
    mock_evaluator_instance = mock_eval_cls.return_value

    # Mock evaluate return value
    req = EvaluationRequest(input_text="in", response_text="res", rubric=[])
    res = EvaluationResult(request=req, scores=[], overall_score=5.0)
    mock_evaluator_instance.evaluate.return_value = res

    # Mock DB in CLI to use temp_db
    mocker.patch("src.cli.db", temp_db)

    # Mock file open
    mock_open = mocker.mock_open(read_data=json.dumps([{"input": "in", "response": "res", "model": "mod"}]))
    mocker.patch("builtins.open", mock_open)

    # Mock args
    args = MagicMock()
    args.file = "batch.json"

    cmd_batch(args)

    assert len(temp_db.get_evaluations()) == 1
    stored = temp_db.get_evaluations()[0]
    assert stored.overall_score == 5.0
