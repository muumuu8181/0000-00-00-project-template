import json
import os
from typing import Optional

from src.models import Intent

try:
    from openai import OpenAI
except ImportError:
    OpenAI = None  # type: ignore


class LLMHandler:
    def __init__(self, api_key: Optional[str] = None) -> None:
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        self.client = None
        if self.api_key and OpenAI:  # type: ignore
            self.client = OpenAI(api_key=self.api_key)

    def process(self, text: str) -> Optional[Intent]:
        if not self.client:
            return None

        system_prompt = (
            "You are a smart home assistant intent parser. "
            "Extract the intent and slots from the user command. "
            "Supported intents: PowerUsage (slots: timeframe), "
            "LaundryReminder (no slots). "
            'Return valid JSON only: {"intent": "IntentName", "slots": {}}. '
            'If no intent matches, return {"intent": null}.'
        )

        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": text},
                ],
                temperature=0,
                response_format={"type": "json_object"},
            )
            content = response.choices[0].message.content
            if not content:
                return None

            data = json.loads(content)
            intent_name = data.get("intent")
            if intent_name:
                return Intent(
                    name=intent_name, slots=data.get("slots", {}), confidence=0.8
                )
        except Exception:
            return None

        return None
