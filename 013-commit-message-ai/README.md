# Commit Message AI

VS Code extension to generate conventional commit messages from staged git diffs using an LLM.

## Features

- Generates commit messages based on staged changes.
- Supports Conventional Commits format.
- Customizable prompt templates.
- Configurable OpenAI Model.
- One-click insertion into the Source Control input box.

## Requirements

- VS Code 1.75.0 or higher.
- OpenAI API Key.

## Extension Settings

This extension contributes the following settings:

- `commitMessageAi.openaiApiKey`: Your OpenAI API Key.
- `commitMessageAi.model`: The OpenAI model to use (default: `gpt-3.5-turbo`).
- `commitMessageAi.template`: Custom prompt template.

## Usage

1. Stage your changes in Git.
2. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
3. Run "Generate Commit Message (AI)".
4. The generated message will be populated in the SCM input box.

## Development

1. Install dependencies:
   ```bash
   make dev
   ```
2. Run tests:
   ```bash
   make test
   ```
3. Compile:
   ```bash
   make build
   ```

## License

MIT
