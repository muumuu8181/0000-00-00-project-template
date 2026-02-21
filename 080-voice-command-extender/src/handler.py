import time
from .models import RecognitionResult
from .nlp_engine import RegexEngine
from .llm_client import LLMClient
from .exceptions import IntentRecognitionError


class VoiceCommandHandler:
    """
    Orchestrates intent recognition using Regex and LLM fallback.
    """

    def __init__(self, nlp_engine: RegexEngine, llm_client: LLMClient) -> None:
        self.nlp_engine = nlp_engine
        self.llm_client = llm_client

    def process_command(self, text: str) -> RecognitionResult:
        """
        Process a voice command text and return a RecognitionResult.
        """
        start_time = time.perf_counter()

        # 1. Try Regex Engine
        intent = self.nlp_engine.match(text)
        source = "regex"

        # 2. Fallback to LLM if no match
        if not intent:
            intent = self.llm_client.process(text)
            source = "llm"

        end_time = time.perf_counter()
        processing_time = (end_time - start_time) * 1000

        if not intent:
            # Should not happen with current MockLLMClient which returns UNKNOWN,
            # but good for safety.
            raise IntentRecognitionError("Could not recognize intent.")

        return RecognitionResult(
            raw_text=text,
            source=source,
            intent=intent,
            processing_time_ms=processing_time,
        )
