# PR Size Labeler

A GitHub Action that automatically labels Pull Requests based on their size (lines changed).

## Features

- Labels PRs as `XS`, `S`, `M`, `L`, or `XL`.
- Configurable thresholds.
- Ignores generated files using glob patterns.
- Can block merge for `XL` PRs.
- Removes old size labels when size changes.

## Usage

Create a workflow file (e.g., `.github/workflows/labeler.yml`):

```yaml
name: PR Size Labeler

on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  pull-requests: write
  contents: read

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./027-pr-size-labeler # Or use the repo path if published
        with:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          xs_max_size: 10
          s_max_size: 100
          m_max_size: 500
          l_max_size: 1000
          fail_if_xl: false
          ignored_files: |
            package-lock.json
            dist/**
            **/*.generated.ts
```

## Inputs

| Input | Description | Default |
| --- | --- | --- |
| `GITHUB_TOKEN` | GitHub Token for API access. | Required |
| `xs_max_size` | Max size for XS label. | 10 |
| `s_max_size` | Max size for S label. | 100 |
| `m_max_size` | Max size for M label. | 500 |
| `l_max_size` | Max size for L label. | 1000 |
| `fail_if_xl` | Fail the action if size is XL. | false |
| `ignored_files` | Glob patterns to ignore (comma or newline separated). | '' |

## Development

```bash
cd 027-pr-size-labeler
npm install
make test
make lint
make build
```
