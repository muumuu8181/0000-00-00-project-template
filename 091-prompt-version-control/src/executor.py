import os
import jinja2
from openai import OpenAI
from anthropic import Anthropic


def execute_prompt(file_path: str, model: str, input_data: str) -> str:
    """
    Executes a prompt file against the specified model.
    The prompt file is treated as a Jinja2 template with 'input' variable.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Prompt file {file_path} not found.")

    with open(file_path, "r", encoding="utf-8") as f:
        template_content = f.read()

    # Render template
    try:
        template = jinja2.Template(template_content)
        prompt_text = template.render(input=input_data)
    except Exception as e:
        raise ValueError(f"Template rendering failed: {e}")

    # Execute
    if "gpt" in model:
        api_key_gpt = os.environ.get("OPENAI_API_KEY")
        if not api_key_gpt:
            raise ValueError("OPENAI_API_KEY environment variable not set.")

        client_gpt = OpenAI(api_key=api_key_gpt)
        response_gpt = client_gpt.chat.completions.create(
            model=model, messages=[{"role": "user", "content": prompt_text}]
        )
        content = response_gpt.choices[0].message.content
        if content is None:
            return ""
        return str(content)

    elif "claude" in model:
        api_key_claude = os.environ.get("ANTHROPIC_API_KEY")
        if not api_key_claude:
            raise ValueError("ANTHROPIC_API_KEY environment variable not set.")

        client_claude = Anthropic(api_key=api_key_claude)
        response_claude = client_claude.messages.create(
            model=model,
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt_text}],
        )
        if response_claude.content and response_claude.content[0].type == "text":
            # mypy might still complain if it doesn't narrow the union based on type check
            # but usually it does for tagged unions.
            # However, Anthropic SDK types might be complex.
            # Let's use getattr to be safe and avoid mypy errors if narrowing fails
            return str(getattr(response_claude.content[0], "text", ""))
        return ""
    else:
        raise ValueError(f"Unsupported model: {model}. Use 'gpt-*' or 'claude-*'.")
