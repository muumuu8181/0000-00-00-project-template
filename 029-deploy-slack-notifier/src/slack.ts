import { ActionInputs, SlackAttachment, SlackBlock, SlackField, SlackPayload, Status } from './types';
import axios from 'axios';

export class SlackNotifier {
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  private getStatusColor(status: Status): string {
    switch (status) {
      case 'success':
        return '#36a64f'; // Green
      case 'failure':
        return '#dc3545'; // Red
      case 'cancelled':
        return '#ffc107'; // Yellow
      default:
        return '#e0e0e0'; // Grey
    }
  }

  private formatMessage(template: string, inputs: ActionInputs): string {
    return template
      .replace(/{status}/g, inputs.status)
      .replace(/{environment}/g, inputs.environment || 'unknown')
      .replace(/{author}/g, inputs.authorName || 'unknown')
      .replace(/{repo}/g, inputs.repoName || 'unknown')
      .replace(/{ref}/g, inputs.ref || 'unknown')
      .replace(/{sha}/g, inputs.sha ? inputs.sha.substring(0, 7) : 'unknown')
      .replace(/{duration}/g, inputs.duration ? `${inputs.duration}s` : 'unknown');
  }

  private createFields(inputs: ActionInputs): SlackField[] {
    const fields: SlackField[] = [];

    if (inputs.environment) {
      fields.push({
        type: 'mrkdwn',
        text: `*Environment:*\n${inputs.environment}`,
      });
    }

    if (inputs.repoName) {
      fields.push({
        type: 'mrkdwn',
        text: `*Repository:*\n${inputs.repoName}`,
      });
    }

    if (inputs.ref) {
      fields.push({
        type: 'mrkdwn',
        text: `*Ref:*\n${inputs.ref}`,
      });
    }

    if (inputs.authorName) {
      fields.push({
        type: 'mrkdwn',
        text: `*Author:*\n${inputs.authorName}`,
      });
    }

    if (inputs.duration) {
      fields.push({
        type: 'mrkdwn',
        text: `*Duration:*\n${inputs.duration}s`,
      });
    }

    if (inputs.workflow) {
      fields.push({
        type: 'mrkdwn',
        text: `*Workflow:*\n${inputs.workflow}`,
      });
    }

    return fields;
  }

  public constructPayload(inputs: ActionInputs): SlackPayload {
    const color = this.getStatusColor(inputs.status);
    let title = `Deployment ${inputs.status}`;

    if (inputs.message) {
      title = this.formatMessage(inputs.message, inputs);
    }

    const blocks: SlackBlock[] = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${title}*`,
        },
      },
    ];

    const fields = this.createFields(inputs);
    if (fields.length > 0) {
      // Slack blocks limit fields to 10 usually, but we have fewer here.
      // Also, createFields returns an array, but section block expects fields property.
      // Wait, blocks structure: { type: 'section', fields: [...] }

      // We need to split fields into chunks of 2? No, Slack handles it, but display is 2 columns.
      // Wait, `fields` in `SlackBlock` definition in `types.ts` is correct.

      blocks.push({
        type: 'section',
        fields: fields,
      });
    }

    if (inputs.commitMessage && inputs.sha) {
      const cleanMessage = inputs.commitMessage.split('\n')[0];
      const commitLink = inputs.repoName
        ? `https://github.com/${inputs.repoName}/commit/${inputs.sha}`
        : '#';

      blocks.push({
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `Commit: <${commitLink}|${inputs.sha.substring(0, 7)}> - ${cleanMessage}`,
          },
        ],
      });
    }

    const attachment: SlackAttachment = {
      color: color,
      blocks: blocks,
    };

    return {
      attachments: [attachment],
    };
  }

  public async send(inputs: ActionInputs): Promise<void> {
    const payload = this.constructPayload(inputs);
    try {
      await axios.post(this.webhookUrl, payload);
    } catch (error: any) {
      // Improve error logging
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to send Slack notification: ${error.message} - ${JSON.stringify(error.response?.data)}`, { cause: error });
      }
      throw new Error(`Failed to send Slack notification: ${error.message}`, { cause: error });
    }
  }
}
