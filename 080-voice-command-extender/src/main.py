import argparse
import sys
from .handler import VoiceCommandHandler
from .nlp_engine import RegexEngine
from .llm_client import MockLLMClient


def main() -> None:
    """CLI entry point for testing voice commands."""
    parser = argparse.ArgumentParser(description="Voice Command Extender CLI")
    parser.add_argument("command", type=str, help="The voice command text.")
    args = parser.parse_args()

    # Initialize components
    # In a real app, we'd check os.environ["OPENAI_API_KEY"] and instantiate
    # a real LLMClient if present.
    llm_client = MockLLMClient()
    nlp_engine = RegexEngine()

    handler = VoiceCommandHandler(nlp_engine=nlp_engine, llm_client=llm_client)

    try:
        result = handler.process_command(args.command)
        # Use Pydantic's JSON serialization
        print(result.model_dump_json(indent=2))
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
