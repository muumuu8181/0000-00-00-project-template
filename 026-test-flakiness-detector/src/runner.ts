import * as exec from '@actions/exec';

export async function runTestCommand(command: string): Promise<number> {
  console.log(`Running test command: ${command}`);
  try {
    const exitCode = await exec.exec(command, [], {
      ignoreReturnCode: true,
      listeners: {
        stdout: (data: Buffer) => {
          process.stdout.write(data);
        },
        stderr: (data: Buffer) => {
          process.stderr.write(data);
        },
      },
    });
    return exitCode;
  } catch (error) {
    console.error(`Error executing command: ${command}`, error);
    // If execution fails (e.g., command not found), return generic failure code
    return 1;
  }
}
