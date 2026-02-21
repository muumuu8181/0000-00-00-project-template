

def test_add_example(temp_db, sample_example):
    example_id = temp_db.add_example(sample_example)
    assert example_id is not None
    assert example_id > 0


def test_get_all_examples(temp_db, sample_example):
    temp_db.add_example(sample_example)
    examples = temp_db.get_all_examples()
    assert len(examples) == 1
    assert examples[0].input_text == "Hello"


def test_get_by_tag(temp_db, sample_example):
    temp_db.add_example(sample_example)
    examples = temp_db.get_examples_by_tag("translation")
    assert len(examples) == 1

    examples = temp_db.get_examples_by_tag("nonexistent")
    assert len(examples) == 0


def test_update_score(temp_db, sample_example):
    example_id = temp_db.add_example(sample_example)
    temp_db.update_score(example_id, 0.95)
    examples = temp_db.get_all_examples()
    assert examples[0].score == 0.95


def test_delete_example(temp_db, sample_example):
    example_id = temp_db.add_example(sample_example)
    temp_db.delete_example(example_id)
    examples = temp_db.get_all_examples()
    assert len(examples) == 0
