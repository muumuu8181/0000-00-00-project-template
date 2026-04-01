import json
import os

from anthropic import Anthropic
from dotenv import load_dotenv

from .models import EvaluationRequest, EvaluationResult, EvaluationScore

load_dotenv()


class Evaluator:
    def __init__(self, api_key: str | None = None, model: str = "claude-3-sonnet-20240229"):
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        if not self.api_key:
            # Ideally we raise an error, but for testing purposes we might want to allow init
            # and fail at call time if not provided.
            pass
        self.client = Anthropic(api_key=self.api_key) if self.api_key else None
        self.model = model

    def _construct_prompt(self, request: EvaluationRequest) -> str:
        rubric_text = "\n".join(
            [f"- {item.name}: {item.description} (Weight: {item.weight})" for item in request.rubric]
        )

        return f"""You are an expert AI evaluator.
Your task is to evaluate a response to a given input based on a specific rubric.

Input:
{request.input_text}

Response to Evaluate:
{request.response_text}

Rubric:
{rubric_text}

Instructions:
1. Evaluate the response against EACH criteria in the rubric.
2. Assign a score from 1 to 5 for each criteria (1=Very Poor, 5=Excellent).
3. Provide a brief reasoning for each score.
4. Output the result as a valid JSON object with the following structure:
{{
  "scores": [
    {{
      "criteria": "Criteria Name",
      "score": 3,
      "reasoning": "Explanation..."
    }},
    ...
  ]
}}

Ensure the JSON is valid and contains no other text.
"""

    def evaluate(self, request: EvaluationRequest) -> EvaluationResult:
        if not self.client:
            raise ValueError("Anthropic API key not provided.")

        prompt = self._construct_prompt(request)

        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=1024,
                temperature=0,
                system="You are a strict and fair evaluator. Output only valid JSON.",
                messages=[{"role": "user", "content": prompt}],
            )

            response_content = ""
            for block in message.content:
                if block.type == "text":
                    response_content = block.text
                    break

            if not response_content:
                raise ValueError("No text content in response")

            # extract JSON if there's extra text (simple heuristic)
            start_idx = response_content.find("{")
            end_idx = response_content.rfind("}") + 1
            if start_idx != -1 and end_idx != -1:
                json_str = response_content[start_idx:end_idx]
            else:
                json_str = response_content

            data = json.loads(json_str)

            scores_data = data.get("scores", [])
            scores = []
            weighted_sum = 0.0
            total_weight = 0.0

            # Map back to rubric items to get weights
            rubric_map = {item.name: item.weight for item in request.rubric}

            for item in scores_data:
                criteria_name = item.get("criteria")
                score_val = item.get("score")
                reasoning = item.get("reasoning")

                # Validation
                if criteria_name not in rubric_map:
                    # Try fuzzy match or skip? Strict for now.
                    # Or maybe the LLM hallucinated a criteria.
                    # We will accept it but default weight to 1.0 if not found,
                    # though ideally we want strict mapping.
                    weight = 1.0
                else:
                    weight = rubric_map[criteria_name]

                scores.append(EvaluationScore(criteria=criteria_name, score=score_val, reasoning=reasoning))

                weighted_sum += score_val * weight
                total_weight += weight

            overall_score = weighted_sum / total_weight if total_weight > 0 else 0.0

            return EvaluationResult(request=request, scores=scores, overall_score=round(overall_score, 2))

        except json.JSONDecodeError as e:
            raise ValueError(f"Failed to parse LLM response as JSON: {e}")
        except Exception as e:
            raise RuntimeError(f"Evaluation failed: {e}")
