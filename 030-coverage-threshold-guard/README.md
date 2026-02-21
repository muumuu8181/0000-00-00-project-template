# Coverage Threshold Guard

A GitHub Action / Tool to read code coverage reports (LCOV) and fail CI if coverage drops below a configured threshold. It also posts a coverage delta as a PR comment.

## Features

- Reads LCOV format coverage reports.
- Compares overall line coverage against a configurable threshold.
- Posts a comment on the Pull Request with:
  - Current coverage percentage.
  - Success/Failure status.
  - Delta from previous coverage (if provided).
- Fails the CI job if coverage is below the threshold.

## Usage

### As a GitHub Action

```yaml
steps:
  - name: Run Tests & Generate Coverage
    run: npm test -- --coverage

  - name: Check Coverage
    uses: ./030-coverage-threshold-guard
    with:
      coverage_file: 'coverage/lcov.info'
      threshold: 80
      token: ${{ secrets.GITHUB_TOKEN }}
```

### Local Development

1.  **Install Dependencies:**
    ```bash
    make install
    ```

2.  **Build:**
    ```bash
    make build
    ```

3.  **Run Tests:**
    ```bash
    make test
    ```

4.  **Lint:**
    ```bash
    make lint
    ```

## Inputs

| Input | Description | Required | Default |
| :--- | :--- | :--- | :--- |
| `coverage_file` | Path to the LCOV coverage file. | **Yes** | - |
| `threshold` | Minimum required coverage percentage (0-100). | **Yes** | - |
| `token` | GitHub Token for posting comments. | **Yes** | - |
| `previous_coverage` | Previous coverage percentage for delta calculation. | No | - |

## Outputs

| Output | Description |
| :--- | :--- |
| `coverage` | The calculated coverage percentage. |
| `delta` | The difference between current and previous coverage. |
| `success` | 'true' if coverage >= threshold, 'false' otherwise. |

## License

MIT
