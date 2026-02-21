from src.models import IntentType


def test_regex_power_usage(nlp_engine):
    """Test regex matching for power usage queries."""
    text = "What used the most power today?"
    intent = nlp_engine.match(text)

    assert intent is not None
    assert intent.intent_type == IntentType.CHECK_POWER_USAGE
    assert intent.parameters["timeframe"] == "today"
    assert intent.parameters["metric"] == "power"


def test_regex_reminder(nlp_engine):
    """Test regex matching for reminder queries."""
    text = "Remind me when the laundry finishes"
    intent = nlp_engine.match(text)

    assert intent is not None
    assert intent.intent_type == IntentType.SET_REMINDER
    assert intent.parameters["device"] == "laundry"
    assert intent.parameters["condition"] == "finishes"


def test_regex_reminder_no_the(nlp_engine):
    """Test regex matching for reminder queries without 'the'."""
    text = "Remind me when dishwasher finishes"
    intent = nlp_engine.match(text)

    assert intent is not None
    assert intent.intent_type == IntentType.SET_REMINDER
    assert intent.parameters["device"] == "dishwasher"
    assert intent.parameters["condition"] == "finishes"


def test_regex_no_match(nlp_engine):
    """Test that unrelated queries return None."""
    text = "Turn on the lights"
    intent = nlp_engine.match(text)

    assert intent is None
