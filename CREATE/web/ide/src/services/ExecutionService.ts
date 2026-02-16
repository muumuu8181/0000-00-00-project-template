declare global {
  interface Window {
    loadPyodide: (config: any) => Promise<any>;
  }
}

export class ExecutionService {
  private pyodide: any = null;
  private outputCallback: ((text: string) => void) | null = null;
  private initializing: boolean = false;

  async init(outputCallback: (text: string) => void) {
    this.outputCallback = outputCallback;
    if (this.pyodide || this.initializing) return;
    this.initializing = true;

    try {
      // Load script if not present
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Pyodide script'));
          document.head.appendChild(script);
        });
      }

      this.outputCallback('Loading Python environment (WebAssembly)...\r\n');

      this.pyodide = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/',
        stdout: (text: string) => this.outputCallback && this.outputCallback(text + '\r\n'),
        stderr: (text: string) => this.outputCallback && this.outputCallback('\x1b[31m' + text + '\x1b[0m\r\n'),
      });

      this.outputCallback('Python 3.11 Ready!\r\n');
    } catch (error) {
      this.outputCallback(`\x1b[31mFailed to load Pyodide: ${error}\x1b[0m\r\n`);
      this.initializing = false;
    }
  }

  async run(code: string) {
    if (!this.pyodide) {
      if (this.outputCallback) this.outputCallback('Pyodide not ready yet.\r\n');
      return;
    }
    try {
      this.outputCallback('\x1b[32m>>> Running...\x1b[0m\r\n');
      await this.pyodide.runPythonAsync(code);
      this.outputCallback('\x1b[32m>>> Done\x1b[0m\r\n');
    } catch (err: any) {
      if (this.outputCallback) {
        this.outputCallback('\x1b[31m' + err.toString() + '\x1b[0m\r\n');
      }
    }
  }
}

export const executionService = new ExecutionService();
