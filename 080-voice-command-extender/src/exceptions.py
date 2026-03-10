class VoiceCommandError(Exception):
    """Base exception for voice command extender."""

    pass


class IntentRecognitionError(VoiceCommandError):
    """Raised when an intent cannot be recognized."""

    pass


class LLMServiceError(VoiceCommandError):
    """Raised when the LLM service fails or is unreachable."""

    pass
