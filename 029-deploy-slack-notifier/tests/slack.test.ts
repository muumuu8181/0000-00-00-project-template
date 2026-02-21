import { SlackNotifier } from '../src/slack';
import { ActionInputs } from '../src/types';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('SlackNotifier', () => {
  const webhookUrl = 'https://hooks.slack.com/services/test';
  let notifier: SlackNotifier;

  beforeEach(() => {
    notifier = new SlackNotifier(webhookUrl);
    jest.clearAllMocks();
  });

  const baseInputs: ActionInputs = {
    webhookUrl,
    status: 'success',
    repoName: 'test-org/test-repo',
    ref: 'refs/heads/main',
    sha: 'abcdef1234567890',
    authorName: 'test-user',
    commitMessage: 'feat: add new feature',
    workflow: 'CI',
    runId: 123
  };

  it('should construct a success payload with correct color', async () => {
    const payload = notifier.constructPayload(baseInputs);
    expect(payload.attachments).toBeDefined();
    expect(payload.attachments![0].color).toBe('#36a64f');
  });

  it('should construct a failure payload with correct color', async () => {
    const inputs = { ...baseInputs, status: 'failure' as const };
    const payload = notifier.constructPayload(inputs);
    expect(payload.attachments![0].color).toBe('#dc3545');
  });

  it('should include environment if provided', async () => {
    const inputs = { ...baseInputs, environment: 'production' };
    const payload = notifier.constructPayload(inputs);

    // Find the section block that has fields
    const fieldsBlock = payload.attachments![0].blocks!.find(b => b.type === 'section' && b.fields);
    expect(fieldsBlock).toBeDefined();

    const fields = fieldsBlock!.fields;
    const envField = fields!.find(f => f.text.includes('*Environment:*'));
    expect(envField).toBeDefined();
    expect(envField!.text).toContain('production');
  });

  it('should replace template variables in message', async () => {
    const inputs = {
      ...baseInputs,
      environment: 'staging',
      message: 'Deployed {ref} to {environment} by {author}'
    };

    const payload = notifier.constructPayload(inputs);
    const titleBlock = payload.attachments![0].blocks![0];
    // Slack payload title is wrapped in *...*
    expect(titleBlock.text!.text).toContain('Deployed refs/heads/main to staging by test-user');
  });

  it('should handle missing optional fields gracefully', async () => {
    const minimalInputs: ActionInputs = {
      webhookUrl,
      status: 'success'
    };
    const payload = notifier.constructPayload(minimalInputs);
    expect(payload.attachments![0].blocks).toBeDefined();
    // Should have title block at least
    expect(payload.attachments![0].blocks!.length).toBeGreaterThan(0);
  });

  it('should send payload using axios', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: 'ok' });
    await notifier.send(baseInputs);
    expect(mockedAxios.post).toHaveBeenCalledWith(webhookUrl, expect.any(Object));
  });

  it('should throw error if axios fails', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('Network Error'));
    await expect(notifier.send(baseInputs)).rejects.toThrow('Failed to send Slack notification: Network Error');
  });
});
