import * as core from '@actions/core';
import { run } from '../src/main';
import { parseLcov } from '../src/parser';
import { checkCoverage } from '../src/logic';
import { postComment } from '../src/commenter';
import fs from 'fs';

jest.mock(
  '@actions/core',
  () => ({
    getInput: jest.fn(),
    setFailed: jest.fn(),
    setOutput: jest.fn(),
  }),
  { virtual: true }
);
jest.mock(
  '@actions/github',
  () => ({
    getOctokit: jest.fn(),
    context: {
      eventName: 'pull_request',
      payload: { pull_request: { number: 123 } },
      repo: { owner: 'me', repo: 'repo' },
    },
  }),
  { virtual: true }
);
jest.mock('../src/parser');
jest.mock('../src/logic');
jest.mock('../src/commenter');
jest.mock('fs');

const mockedCore = core as jest.Mocked<typeof core>;
const mockedParseLcov = parseLcov as jest.MockedFunction<typeof parseLcov>;
const mockedCheckCoverage = checkCoverage as jest.MockedFunction<
  typeof checkCoverage
>;
const mockedPostComment = postComment as jest.MockedFunction<
  typeof postComment
>;
const mockedFs = fs as jest.Mocked<typeof fs>;

describe('Main Run', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should run successfully when inputs are valid and coverage passes', async () => {
    // Inputs
    mockedCore.getInput.mockImplementation((name) => {
      if (name === 'coverage_file') return 'coverage/lcov.info';
      if (name === 'threshold') return '80';
      if (name === 'token') return 'fake-token';
      return '';
    });

    // Mocks
    mockedFs.existsSync.mockReturnValue(true);
    mockedParseLcov.mockResolvedValue({
      lines: { total: 100, hit: 90, pct: 90 },
      functions: { total: 10, hit: 9, pct: 90 },
      branches: { total: 10, hit: 9, pct: 90 },
    });
    mockedCheckCoverage.mockReturnValue({
      current: 90,
      threshold: 80,
      isSuccess: true,
      delta: 0,
    });

    // Execute
    await run();

    // Verify
    expect(mockedCore.getInput).toHaveBeenCalledWith('coverage_file', {
      required: true,
    });
    expect(mockedParseLcov).toHaveBeenCalledWith('coverage/lcov.info');
    expect(mockedCheckCoverage).toHaveBeenCalled();
    expect(mockedPostComment).toHaveBeenCalled();
    expect(mockedCore.setFailed).not.toHaveBeenCalled();
    expect(mockedCore.setOutput).toHaveBeenCalledWith('success', true);
  });

  it('should fail if coverage file does not exist', async () => {
    mockedCore.getInput.mockImplementation((name) => {
      if (name === 'coverage_file') return 'missing.info';
      if (name === 'threshold') return '80';
      if (name === 'token') return 'fake-token';
      return '';
    });

    mockedFs.existsSync.mockReturnValue(false);

    await run();

    expect(mockedCore.setFailed).toHaveBeenCalledWith(
      expect.stringContaining('Coverage file not found')
    );
  });

  it('should fail if threshold is invalid', async () => {
    mockedCore.getInput.mockImplementation((name) => {
      if (name === 'coverage_file') return 'coverage.info';
      if (name === 'threshold') return 'invalid';
      if (name === 'token') return 'fake-token';
      return '';
    });

    mockedFs.existsSync.mockReturnValue(true);

    await run();

    expect(mockedCore.setFailed).toHaveBeenCalledWith(
      expect.stringContaining('Invalid threshold value')
    );
  });
});
