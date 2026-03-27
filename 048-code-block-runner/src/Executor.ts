import { spawn } from 'child_process';

export interface Executor {
  run(code: string): Promise<string>;
}

export abstract class BaseExecutor implements Executor {
  abstract run(code: string): Promise<string>;

  protected async executeCommand(
    command: string,
    args: string[],
    input?: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args);
      let stdout = '';
      let stderr = '';

      if (input) {
        child.stdin.write(input);
        child.stdin.end();
      }

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code !== 0) {
          // Return error as output, or distinguish?
          // The requirement says "show output inline". Errors are output.
          resolve(
            stdout + (stderr ? `\nError:\n${stderr}` : '') + `\n(Exit Code: ${code})`
          );
        } else {
          resolve(stdout);
        }
      });

      child.on('error', (err) => {
        reject(err);
      });
    });
  }
}

export class PythonExecutor extends BaseExecutor {
  async run(code: string): Promise<string> {
    return this.executeCommand('python3', ['-'], code);
  }
}

export class JavaScriptExecutor extends BaseExecutor {
  async run(code: string): Promise<string> {
    return this.executeCommand('node', ['-'], code);
  }
}

export class ShellExecutor extends BaseExecutor {
  async run(code: string): Promise<string> {
    // bash -s reads commands from stdin
    return this.executeCommand('bash', ['-s'], code);
  }
}
