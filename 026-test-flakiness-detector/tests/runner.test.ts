import { runTestCommand } from '../src/runner';
import * as exec from '@actions/exec';

jest.mock('@actions/exec');

describe('runTestCommand', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return exit code 0 when command succeeds', async () => {
    (exec.exec as jest.Mock).mockResolvedValue(0);

    const exitCode = await runTestCommand('echo hello');

    expect(exitCode).toBe(0);
    expect(exec.exec).toHaveBeenCalledWith('echo hello', [], expect.objectContaining({
      ignoreReturnCode: true
    }));
  });

  it('should return exit code 1 when command fails execution', async () => {
    (exec.exec as jest.Mock).mockResolvedValue(1);

    const exitCode = await runTestCommand('false');

    expect(exitCode).toBe(1);
  });

  it('should return exit code 1 when execution throws error', async () => {
    (exec.exec as jest.Mock).mockRejectedValue(new Error('Spawn failed'));

    const exitCode = await runTestCommand('missing-command');

    expect(exitCode).toBe(1);
  });
});
