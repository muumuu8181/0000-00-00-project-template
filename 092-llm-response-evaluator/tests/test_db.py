from src.models import EvaluationRequest, EvaluationResult, EvaluationScore


def test_add_get_evaluation(temp_db):
    req = EvaluationRequest(input_text="test", response_text="resp", rubric=[])
    res = EvaluationResult(
        request=req, scores=[EvaluationScore(criteria="Faithfulness", score=5, reasoning="Good")], overall_score=5.0
    )

    eval_id = temp_db.add_evaluation(res)
    assert eval_id > 0

    fetched = temp_db.get_evaluation(eval_id)
    assert fetched is not None
    assert fetched.overall_score == 5.0
    assert fetched.request.input_text == "test"
    assert fetched.id == eval_id


def test_get_history(temp_db):
    # Add multiple evaluations
    for i in range(5):
        req = EvaluationRequest(input_text=f"test {i}", response_text="resp", rubric=[])
        res = EvaluationResult(request=req, scores=[], overall_score=float(i))
        temp_db.add_evaluation(res)

    history = temp_db.get_evaluations(limit=3)
    assert len(history) == 3
    # Check sorting (DESC by default, i=4 was last inserted)
    assert history[0].overall_score == 4.0
    assert history[1].overall_score == 3.0
    assert history[2].overall_score == 2.0
