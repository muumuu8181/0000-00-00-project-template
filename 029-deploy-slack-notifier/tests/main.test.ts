import * as core from '@actions/core';
import * as github from '@actions/github';
import { run } from '../src/main';
import { SlackNotifier } from '../src/slack';

jest.mock('@actions/core');
jest.mock('@actions/github');
jest.mock('../src/slack');

const mockedCore = core as jest.Mocked<typeof core>;
const mockedNotifier = SlackNotifier as jest.MockedClass<typeof SlackNotifier>;

describe('Main Action', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mocks
    mockedCore.getInput.mockImplementation((name) => {
      switch (name) {
        case 'webhook-url': return 'https://example.com/webhook';
        case 'status': return 'success';
        default: return '';
      }
    });

    Object.defineProperty(github, 'context', {
      value: {
        payload: {
          repository: { full_name: 'org/repo' },
          head_commit: { message: 'test commit' }
        },
        repo: { owner: 'org', repo: 'repo' },
        ref: 'refs/heads/main',
        sha: 'sha123',
        actor: 'user',
        workflow: 'ci'
      },
      writable: true
    });
  });

  it('should run successfully with minimal inputs', async () => {
    await run();
    expect(mockedNotifier).toHaveBeenCalledWith('https://example.com/webhook');
    const instance = mockedNotifier.mock.instances[0];
    expect(instance.send).toHaveBeenCalledWith(expect.objectContaining({
      status: 'success',
      repoName: 'org/repo',
      sha: 'sha123'
    }));
    expect(mockedCore.setFailed).not.toHaveBeenCalled();
  });

  it('should handle missing commit message fallback', async () => {
    Object.defineProperty(github, 'context', {
      value: {
        payload: {},
        repo: { owner: 'org', repo: 'repo' },
        ref: 'refs/heads/main',
        sha: 'sha123',
        actor: 'user',
        workflow: 'ci'
      },
      writable: true
    });

    await run();
    const instance = mockedNotifier.mock.instances[0];
    expect(instance.send).toHaveBeenCalledWith(expect.objectContaining({
      commitMessage: 'No commit message available'
    }));
  });

  it('should parse duration input correctly', async () => {
    mockedCore.getInput.mockImplementation((name) => {
      if (name === 'duration') return '123';
      if (name === 'webhook-url') return 'url';
      if (name === 'status') return 'success';
      return '';
    });

    await run();
    const instance = mockedNotifier.mock.instances[0];
    expect(instance.send).toHaveBeenCalledWith(expect.objectContaining({
      duration: 123
    }));
  });

  it('should set failed if notifier throws error', async () => {
    const error = new Error('Slack error');
    mockedNotifier.prototype.send.mockRejectedValue(error);

    await run();
    expect(mockedCore.setFailed).toHaveBeenCalledWith('Slack error');
  });
});
