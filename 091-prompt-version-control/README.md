# 091-Prompt-Version-Control

Git-like version control system for LLM prompts. Track changes, branch prompts for A/B testing, tag production versions, and diff prompt iterations.

## Features

- **Init**: Initialize a new prompt repository.
- **Add**: Track prompt files.
- **Commit**: Save versions of prompts.
- **Branch**: Create branches for experimentation.
- **Checkout**: Switch between branches or versions.
- **Log**: View commit history.
- **Diff**: Compare versions.
- **Run**: Execute prompts using OpenAI or Anthropic APIs.

## Usage

```bash
# Initialize
pvc init

# Create a prompt
echo "You are a helpful assistant." > prompt.txt

# Add and commit
pvc add prompt.txt
pvc commit -m "Initial commit"

# Create a branch
pvc branch experiment-a
pvc checkout experiment-a

# Modify prompt
echo "You are a sarcastic assistant." > prompt.txt
pvc add prompt.txt
pvc commit -m "Make it sarcastic"

# Run prompt
pvc run prompt.txt --model gpt-3.5-turbo --input "Hello"
```

## Development

```bash
make install
make test
make lint
```
