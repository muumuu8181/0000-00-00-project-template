import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import path from 'path';
import fs from 'fs-extra';
import { PathValidator } from '../src/lib/path-validator.js';
import { RateLimiter } from '../src/lib/rate-limiter.js';
import { FileSystemManager } from '../src/lib/filesystem.js';

const TEST_DIR = path.resolve(process.cwd(), 'test-data-unit');

describe('PathValidator', () => {
  it('should allow paths within allowed directory', () => {
    const validator = new PathValidator(TEST_DIR);
    const validPath = path.join(TEST_DIR, 'file.txt');
    expect(validator.validate(validPath)).toBe(validPath);
  });

  it('should reject paths outside allowed directory', () => {
    const validator = new PathValidator(TEST_DIR);
    // Use try/catch or expect(() => ...).toThrow()
    expect(() => validator.validate('/etc/passwd')).toThrow(/Access denied/);
    expect(() => validator.validate(path.resolve(TEST_DIR, '../outside.txt'))).toThrow(/Access denied/);
  });
});

describe('RateLimiter', () => {
  it('should allow requests within limit', () => {
    const limiter = new RateLimiter(10, 1000);
    expect(limiter.check()).toBe(true);
  });

  it('should block requests exceeding limit', () => {
    // 1 token, refill takes 10s.
    const limiter = new RateLimiter(1, 10000);
    expect(limiter.check()).toBe(true); // Consumes 1
    expect(limiter.check()).toBe(false); // No tokens left
  });
});

describe('FileSystemManager', () => {
  let fsManager: FileSystemManager;
  let validator: PathValidator;

  beforeEach(async () => {
    await fs.ensureDir(TEST_DIR);
    validator = new PathValidator(TEST_DIR);
    fsManager = new FileSystemManager(validator);
  });

  afterEach(async () => {
    await fs.remove(TEST_DIR);
  });

  it('should write and read file', async () => {
    const filePath = path.join(TEST_DIR, 'test.txt');
    await fsManager.writeFile(filePath, 'hello world');
    const content = await fsManager.readFile(filePath);
    expect(content).toBe('hello world');
  });

  it('should list directory', async () => {
    await fsManager.writeFile(path.join(TEST_DIR, 'a.txt'), 'content a');
    await fsManager.writeFile(path.join(TEST_DIR, 'b.txt'), 'content b');

    const files = await fsManager.listDirectory(TEST_DIR);
    expect(files).toContain('a.txt');
    expect(files).toContain('b.txt');
  });

  it('should delete file', async () => {
    const filePath = path.join(TEST_DIR, 'to-delete.txt');
    await fsManager.writeFile(filePath, 'bye');

    // verify exists
    expect(await fs.pathExists(filePath)).toBe(true);

    await fsManager.deleteFile(filePath);

    // verify gone
    expect(await fs.pathExists(filePath)).toBe(false);
  });

  it('should search files', async () => {
    const foundPath = path.join(TEST_DIR, 'found.txt');
    const notFoundPath = path.join(TEST_DIR, 'not-found.txt');

    await fsManager.writeFile(foundPath, 'this is a secret code');
    await fsManager.writeFile(notFoundPath, 'public information');

    const results = await fsManager.searchFiles(TEST_DIR, 'secret');
    expect(results).toHaveLength(1);
    expect(results[0]).toBe(foundPath);
  });
});
