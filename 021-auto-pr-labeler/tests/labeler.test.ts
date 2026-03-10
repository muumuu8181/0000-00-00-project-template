import { Labeler } from '../src/labeler';
import * as github from '@actions/github';

jest.mock('@actions/github');
jest.mock('@actions/core');

describe('Labeler', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let mockOctokit: any;
  let labeler: Labeler;

  beforeEach(() => {
    jest.clearAllMocks();

    mockOctokit = {
      rest: {
        pulls: {
          get: jest.fn(),
          listFiles: jest.fn(),
        },
        issues: {
          listLabelsOnIssue: jest.fn(),
          addLabels: jest.fn(),
          removeLabel: jest.fn(),
        },
      },
      paginate: {
        iterator: jest.fn(),
      },
    };

    (github.getOctokit as jest.Mock).mockReturnValue(mockOctokit);

    Object.defineProperty(github, 'context', {
      value: {
        payload: {
          pull_request: {
            number: 123,
          },
        },
        repo: {
          owner: 'owner',
          repo: 'repo',
        },
      },
      writable: true,
    });
  });

  it('should add labels when files match', async () => {
    const config = {
      rules: [{ labels: ['bug'], files: ['src/**/*.ts'] }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Fix bug', head: { ref: 'bugfix/123' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'src/foo.ts' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({ data: [] });

    labeler = new Labeler('token', config, false);
    await labeler.run();

    expect(mockOctokit.rest.issues.addLabels).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      labels: ['bug'],
    });
  });

  it('should add labels when title matches regex', async () => {
    const config = {
      rules: [{ labels: ['feat'], title: '^feat:.*' }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'feat: add new feature', head: { ref: 'feature/123' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({ data: [] });

    labeler = new Labeler('token', config, false);
    await labeler.run();

    expect(mockOctokit.rest.issues.addLabels).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      labels: ['feat'],
    });
  });

  it('should add labels when branch matches regex', async () => {
    const config = {
      rules: [{ labels: ['wip'], branch: '^wip/.*' }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Work in progress', head: { ref: 'wip/my-feature' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({ data: [] });

    labeler = new Labeler('token', config, false);
    await labeler.run();

    expect(mockOctokit.rest.issues.addLabels).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      labels: ['wip'],
    });
  });

  it('should not add labels if rules do not match', async () => {
    const config = {
      rules: [{ labels: ['bug'], files: ['src/**/*.ts'] }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Update docs', head: { ref: 'docs/update' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({ data: [] });

    labeler = new Labeler('token', config, false);
    await labeler.run();

    expect(mockOctokit.rest.issues.addLabels).not.toHaveBeenCalled();
  });

  it('should remove labels if enabled and rule does not match', async () => {
    const config = {
      rules: [{ labels: ['bug'], files: ['src/**/*.ts'] }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Update docs', head: { ref: 'docs/update' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({
      data: [{ name: 'bug' }],
    });

    labeler = new Labeler('token', config, true); // Enable removal
    await labeler.run();

    expect(mockOctokit.rest.issues.removeLabel).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      name: 'bug',
    });
  });

  it('should NOT remove labels if disabled', async () => {
    const config = {
      rules: [{ labels: ['bug'], files: ['src/**/*.ts'] }],
    };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Update docs', head: { ref: 'docs/update' } },
    });

    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());

    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({
      data: [{ name: 'bug' }],
    });

    labeler = new Labeler('token', config, false); // Disable removal
    await labeler.run();

    expect(mockOctokit.rest.issues.removeLabel).not.toHaveBeenCalled();
  });

  it('should handle API errors gracefully', async () => {
    const config = { rules: [] };
    mockOctokit.rest.pulls.get.mockRejectedValue(new Error('API Error'));

    labeler = new Labeler('token', config, false);

    await expect(labeler.run()).rejects.toThrow('API Error');
  });

  it('should handle empty config', async () => {
    const config = { rules: [] };

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: { title: 'Update docs', head: { ref: 'docs/update' } },
    });
    async function* mockIterator() {
      yield { data: [{ filename: 'README.md' }] };
    }
    mockOctokit.paginate.iterator.mockReturnValue(mockIterator());
    mockOctokit.rest.issues.listLabelsOnIssue.mockResolvedValue({ data: [] });

    labeler = new Labeler('token', config, false);
    await labeler.run();

    expect(mockOctokit.rest.issues.addLabels).not.toHaveBeenCalled();
    expect(mockOctokit.rest.issues.removeLabel).not.toHaveBeenCalled();
  });
});
