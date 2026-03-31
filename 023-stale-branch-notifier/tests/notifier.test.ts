import { Octokit } from '@octokit/rest';
import { StaleBranchNotifier } from '../src/notifier';

// Mock Octokit
jest.mock('@octokit/rest', () => {
  const mOctokit = {
    repos: { listBranches: jest.fn() },
    git: { getCommit: jest.fn() },
    pulls: { list: jest.fn(), update: jest.fn() },
    issues: { createComment: jest.fn(), create: jest.fn() },
    paginate: jest.fn(),
  };
  return { Octokit: jest.fn(() => mOctokit) };
});

type MockOctokit = {
  repos: { listBranches: jest.Mock };
  git: { getCommit: jest.Mock };
  pulls: { list: jest.Mock; update: jest.Mock };
  issues: { createComment: jest.Mock; create: jest.Mock };
  paginate: jest.Mock;
};

describe('StaleBranchNotifier', () => {
  let notifier: StaleBranchNotifier;
  let mockOctokitInstance: MockOctokit;

  const config = {
    githubToken: 'token',
    owner: 'owner',
    repo: 'repo',
    staleDays: 30,
    dryRun: false,
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-01T00:00:00Z'));
    jest.clearAllMocks();
    mockOctokitInstance = new Octokit() as unknown as MockOctokit;
    notifier = new StaleBranchNotifier(config);
    // Access the mocked instance methods
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (notifier as any).octokit = mockOctokitInstance;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const setBranches = (branches: unknown[]) => {
    mockOctokitInstance.paginate.mockResolvedValue(branches);
  };

  const setCommitDate = (date: string) => {
    mockOctokitInstance.git.getCommit.mockResolvedValue({
      data: { author: { date } },
    });
  };

  const setPRs = (prs: unknown[]) => {
    mockOctokitInstance.pulls.list.mockResolvedValue({ data: prs });
  };

  it('should identify stale branch and create issue if no PR exists', async () => {
    const staleDate = new Date();
    staleDate.setDate(staleDate.getDate() - 31); // 31 days ago

    setBranches([{ name: 'feature/stale', commit: { sha: 'sha1' } }]);
    setCommitDate(staleDate.toISOString());
    setPRs([]);

    await notifier.run();

    expect(mockOctokitInstance.paginate).toHaveBeenCalledWith(
      mockOctokitInstance.repos.listBranches,
      expect.anything()
    );
    expect(mockOctokitInstance.git.getCommit).toHaveBeenCalled();
    expect(mockOctokitInstance.issues.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Stale Branch: feature/stale',
      })
    );
  });

  it('should identify stale branch and comment/close PR if PR exists', async () => {
    const staleDate = new Date();
    staleDate.setDate(staleDate.getDate() - 31); // 31 days ago

    setBranches([{ name: 'feature/stale', commit: { sha: 'sha1' } }]);
    setCommitDate(staleDate.toISOString());
    setPRs([{ number: 123 }]);

    await notifier.run();

    expect(mockOctokitInstance.issues.createComment).toHaveBeenCalledWith(
      expect.objectContaining({
        issue_number: 123,
      })
    );
    expect(mockOctokitInstance.pulls.update).toHaveBeenCalledWith(
      expect.objectContaining({
        pull_number: 123,
        state: 'closed',
      })
    );
  });

  it('should ignore fresh branches', async () => {
    const freshDate = new Date();
    freshDate.setDate(freshDate.getDate() - 29); // 29 days ago

    setBranches([{ name: 'feature/fresh', commit: { sha: 'sha2' } }]);
    setCommitDate(freshDate.toISOString());

    await notifier.run();

    expect(mockOctokitInstance.issues.create).not.toHaveBeenCalled();
    expect(mockOctokitInstance.issues.createComment).not.toHaveBeenCalled();
  });

  it('should respect dry-run mode', async () => {
    const staleDate = new Date();
    staleDate.setDate(staleDate.getDate() - 31);

    const dryNotifier = new StaleBranchNotifier({ ...config, dryRun: true });
    // Inject mock
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (dryNotifier as any).octokit = mockOctokitInstance;

    setBranches([{ name: 'feature/stale', commit: { sha: 'sha1' } }]);
    setCommitDate(staleDate.toISOString());
    setPRs([]);

    await dryNotifier.run();

    expect(mockOctokitInstance.issues.create).not.toHaveBeenCalled();
  });

  it('should handle API errors gracefully', async () => {
    mockOctokitInstance.paginate.mockRejectedValue(new Error('API Error'));

    await expect(notifier.run()).rejects.toThrow('API Error');
  });

  it('should ignore main and master branches', async () => {
    setBranches([
      { name: 'main', commit: { sha: 'sha1' } },
      { name: 'master', commit: { sha: 'sha2' } },
    ]);

    await notifier.run();

    expect(mockOctokitInstance.git.getCommit).not.toHaveBeenCalled();
  });

  it('should consider boundary case (exactly 30 days) as NOT stale', async () => {
    const boundaryDate = new Date(); // This will be 2024-01-01T00:00:00Z
    boundaryDate.setDate(boundaryDate.getDate() - 30);
    // 2023-12-02T00:00:00Z

    setBranches([{ name: 'feature/boundary', commit: { sha: 'sha1' } }]);
    setCommitDate(boundaryDate.toISOString());

    await notifier.run();

    expect(mockOctokitInstance.issues.create).not.toHaveBeenCalled();
  });

  it('should consider boundary case (30 days + 1 second) as stale', async () => {
    const staleDate = new Date();
    staleDate.setDate(staleDate.getDate() - 30);
    staleDate.setSeconds(staleDate.getSeconds() - 1); // 30 days and 1 second ago

    setBranches([{ name: 'feature/boundary-stale', commit: { sha: 'sha1' } }]);
    setCommitDate(staleDate.toISOString());
    setPRs([]);

    await notifier.run();

    expect(mockOctokitInstance.issues.create).toHaveBeenCalled();
  });
});
