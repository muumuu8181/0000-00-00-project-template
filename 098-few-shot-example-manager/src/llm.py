import os
import logging
from typing import List, Optional
from anthropic import Anthropic, AnthropicError

from src.models import Example

logger = logging.getLogger(__name__)


class LLMClient:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        if not self.api_key:
            logger.warning(
                "ANTHROPIC_API_KEY not found. LLM features will be disabled."
            )
            self.client = None
        else:
            self.client = Anthropic(api_key=self.api_key)

    def format_few_shot_prompt(self, examples: List[Example]) -> str:
        prompt = ""
        for i, example in enumerate(examples):
            prompt += f"Example {i+1}:\nInput: {example.input_text}\nOutput: {example.output_text}\n\n"
        return prompt

    def generate_completion(
        self,
        user_prompt: str,
        examples: List[Example],
        model: str = "claude-3-haiku-20240307",
    ) -> str:
        if not self.client:
            raise ValueError("Anthropic API key not configured.")

        # Construct the system prompt or just prepend examples to the user message
        # A common pattern is to put examples in the system prompt or as a series of User/Assistant messages.
        # For simplicity here, we'll put them in the system prompt context.

        system_prompt = "You are a helpful assistant. Use the following examples to understand the task:\n\n"
        system_prompt += self.format_few_shot_prompt(examples)

        try:
            message = self.client.messages.create(
                max_tokens=1024,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}],
                model=model,
            )

            response_text = ""
            for block in message.content:
                if block.type == "text":
                    response_text += block.text
            return response_text
        except AnthropicError as e:
            logger.error(f"Anthropic API error: {e}")
            raise
