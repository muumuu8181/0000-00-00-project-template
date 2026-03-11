# Deploy Slack Notifier

A GitHub Action to post rich deployment notifications to Slack on workflow success/failure.

## Features

- Rich notifications with status color (Green/Red).
- Includes Commit, Author, Environment, Duration, and Workflow info.
- Custom message support with template variables.

## Usage

```yaml
- name: Notify Slack
  uses: ./029-deploy-slack-notifier
  if: always()
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
    status: ${{ job.status }}
    environment: production
    message: "Deployed {ref} to {environment}"
```

## Inputs

| Input | Description | Required | Default |
| --- | --- | --- | --- |
| `webhook-url` | Slack Incoming Webhook URL | Yes | |
| `status` | Job status (`success`, `failure`, `cancelled`) | Yes | |
| `environment` | Deployment environment name | No | |
| `message` | Custom message or title (supports templates like `{ref}`, `{author}`) | No | |
| `duration` | Duration in seconds | No | |

## Development

```bash
make install
make test
make lint
make build
```
