import os
import sys

from dotenv import load_dotenv

# Ensure src is in python path if run directly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.ha_client import HomeAssistantClient
from src.handlers.laundry_reminder import handle_laundry_reminder
from src.handlers.power_usage import handle_power_usage
from src.models import ExecutionResult
from src.nlp.llm_handler import LLMHandler
from src.nlp.regex_matcher import RegexMatcher

load_dotenv()


class VoiceCommandExtender:
    def __init__(self) -> None:
        self.regex_matcher = RegexMatcher()
        self.llm_handler = LLMHandler()
        self.ha_client = HomeAssistantClient()

    def process_command(self, text: str) -> ExecutionResult:
        # 1. Try Regex
        intent = self.regex_matcher.match(text)

        # 2. Try LLM Fallback
        if not intent:
            intent = self.llm_handler.process(text)

        if not intent:
            return ExecutionResult(
                success=False, message="Sorry, I didn't understand that command."
            )

        # 3. Dispatch to Handler
        if intent.name == "PowerUsage":
            return handle_power_usage(intent, self.ha_client)
        elif intent.name == "LaundryReminder":
            return handle_laundry_reminder(intent, self.ha_client)
        else:
            return ExecutionResult(
                success=False, message=f"No handler for intent: {intent.name}"
            )


def main() -> None:
    if len(sys.argv) < 2:
        print('Usage: python src/main.py "your command here"')
        sys.exit(1)

    command = sys.argv[1]
    extender = VoiceCommandExtender()
    result = extender.process_command(command)
    print(f"Result: {result.message}")
    if result.data:
        print(f"Data: {result.data}")


if __name__ == "__main__":
    main()
