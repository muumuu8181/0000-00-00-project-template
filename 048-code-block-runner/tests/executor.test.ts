import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PythonExecutor, JavaScriptExecutor, ShellExecutor } from '../src/Executor';
import { EventEmitter } from 'events';
import * as child_process from 'child_process';

vi.mock('child_process');

describe('Executors', () => {
  let mockSpawn: any;

  beforeEach(() => {
    mockSpawn = vi.mocked(child_process.spawn);
    mockSpawn.mockReset();
  });

  const setupMockProcess = (stdout: string, stderr: string, code: number) => {
    const processMock: any = new EventEmitter();
    processMock.stdout = new EventEmitter();
    processMock.stderr = new EventEmitter();
    processMock.stdin = { write: vi.fn(), end: vi.fn() };

    mockSpawn.mockReturnValue(processMock);

    // Simulate async process execution
    setTimeout(() => {
      if (stdout) processMock.stdout.emit('data', stdout);
      if (stderr) processMock.stderr.emit('data', stderr);
      processMock.emit('close', code);
    }, 10);

    return processMock;
  };

  it('PythonExecutor should execute code successfully', async () => {
    setupMockProcess('Hello Python', '', 0);
    const executor = new PythonExecutor();
    const result = await executor.run('print("Hello Python")');
    expect(result).toBe('Hello Python');
    expect(mockSpawn).toHaveBeenCalledWith('python3', ['-']);
  });

  it('JavaScriptExecutor should execute code successfully', async () => {
    setupMockProcess('Hello JS', '', 0);
    const executor = new JavaScriptExecutor();
    const result = await executor.run('console.log("Hello JS")');
    expect(result).toBe('Hello JS');
    expect(mockSpawn).toHaveBeenCalledWith('node', ['-']);
  });

  it('ShellExecutor should execute code successfully', async () => {
    setupMockProcess('Hello Shell', '', 0);
    const executor = new ShellExecutor();
    const result = await executor.run('echo "Hello Shell"');
    expect(result).toBe('Hello Shell');
    expect(mockSpawn).toHaveBeenCalledWith('bash', ['-s']);
  });

  it('should handle execution errors (non-zero exit code)', async () => {
    setupMockProcess('', 'SyntaxError', 1);
    const executor = new PythonExecutor();
    const result = await executor.run('invalid code');
    expect(result).toContain('SyntaxError');
    expect(result).toContain('(Exit Code: 1)');
  });

  it('should handle spawn errors', async () => {
    const processMock: any = new EventEmitter();
    processMock.stdout = new EventEmitter();
    processMock.stderr = new EventEmitter();
    processMock.stdin = { write: vi.fn(), end: vi.fn() };

    mockSpawn.mockReturnValue(processMock);

    setTimeout(() => {
      processMock.emit('error', new Error('Spawn failed'));
    }, 10);

    const executor = new PythonExecutor();
    await expect(executor.run('code')).rejects.toThrow('Spawn failed');
  });
});
