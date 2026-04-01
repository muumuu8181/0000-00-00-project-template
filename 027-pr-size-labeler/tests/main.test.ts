import * as core from '@actions/core';
import { run } from '../src/main';
import { GitHubService } from '../src/github';

jest.mock('../src/github');
jest.mock('@actions/core');

const MockGitHubService = GitHubService as jest.MockedClass<typeof GitHubService>;

describe('run', () => {
  let getInputMock: jest.Mock;
  let setFailedMock: jest.Mock;
  let infoMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    getInputMock = core.getInput as jest.Mock;
    setFailedMock = core.setFailed as jest.Mock;
    infoMock = core.info as jest.Mock;

    getInputMock.mockImplementation((name: string) => {
      switch (name) {
        case 'GITHUB_TOKEN':
          return 'token';
        case 'xs_max_size':
          return '10';
        case 's_max_size':
          return '100';
        case 'm_max_size':
          return '500';
        case 'l_max_size':
          return '1000';
        case 'fail_if_xl':
          return 'false';
        case 'ignored_files':
          return '';
        default:
          return '';
      }
    });

    MockGitHubService.prototype.getChangedFiles.mockResolvedValue([
      { filename: 'a.ts', additions: 10, deletions: 5, status: 'modified' },
    ]);
    MockGitHubService.prototype.getLabels.mockResolvedValue([]);
    MockGitHubService.prototype.addLabel.mockResolvedValue(undefined);
    MockGitHubService.prototype.removeLabel.mockResolvedValue(undefined);
  });

  test('calculates size and adds correct label (S)', async () => {
    // 15 lines -> S (XS is 10)
    await run();

    expect(MockGitHubService.prototype.addLabel).toHaveBeenCalledWith('S');
    expect(infoMock).toHaveBeenCalledWith('Adding label: S');
    expect(setFailedMock).not.toHaveBeenCalled();
  });

  test('removes old size label if present', async () => {
    MockGitHubService.prototype.getLabels.mockResolvedValue(['XS']);

    await run();

    // Label should be S. Old label XS should be removed.
    expect(MockGitHubService.prototype.removeLabel).toHaveBeenCalledWith('XS');
    expect(MockGitHubService.prototype.addLabel).toHaveBeenCalledWith('S');
  });

  test('fails if fail_if_xl is true and size is XL', async () => {
    getInputMock.mockImplementation((name: string) => {
      if (name === 'fail_if_xl') return 'true';
      if (name === 'GITHUB_TOKEN') return 'token';
      // Default thresholds
      if (name.includes('max_size')) {
        if (name === 'xs_max_size') return '10';
        if (name === 's_max_size') return '100';
        if (name === 'm_max_size') return '500';
        if (name === 'l_max_size') return '1000';
      }
      return '';
    });

    MockGitHubService.prototype.getChangedFiles.mockResolvedValue([
      { filename: 'big.ts', additions: 2000, deletions: 0, status: 'added' },
    ]);

    await run();

    expect(MockGitHubService.prototype.addLabel).toHaveBeenCalledWith('XL');
    expect(setFailedMock).toHaveBeenCalledWith('PR is too large (XL). Blocking merge.');
  });
});
