# Auto PR Labeler

Automatically label Pull Requests based on changed files, PR title patterns, and branch names using configurable glob rules. Supports label groups and removal.

## Features

- **File-based rules**: Label based on changed files (glob patterns).
- **Title-based rules**: Label based on PR title (regex).
- **Branch-based rules**: Label based on branch name (regex).
- **Label removal**: Optionally remove labels when they no longer match.

## Inputs

| Name | Description | Required | Default |
| --- | --- | --- | --- |
| `github-token` | The GITHUB_TOKEN secret. | Yes | |
| `configuration-path` | Path to the configuration file. | No | `.github/labeler.yml` |
| `configuration-content` | Inline configuration content (YAML). | No | |
| `enable-label-removal` | Whether to remove labels when they no longer match. | No | `false` |

## Usage

```yaml
steps:
- uses: actions/checkout@v3
- uses: ./
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    configuration-path: .github/labeler.yml
```

## Configuration

Example `.github/labeler.yml`:

```yaml
rules:
  - labels: ["bug"]
    title: "^fix:"
    branch: "^bugfix/"
  - labels: ["feature"]
    title: "^feat:"
    branch: "^feature/"
  - labels: ["frontend"]
    files: ["src/ui/**/*", "*.html"]
  - labels: ["backend"]
    files: ["src/api/**/*", "backend/**/*"]
```

## Development

- `make install`: Install dependencies
- `make build`: Build the action
- `make test`: Run tests
- `make lint`: Run linting
