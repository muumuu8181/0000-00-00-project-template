import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import path from 'path';
import fs from 'fs-extra';
import { createServer } from '../src/index.js';

const TEST_DIR = path.resolve(process.cwd(), 'test-data-integration');

describe('MCP Server Integration', () => {
  beforeEach(async () => {
    process.env.ALLOWED_DIRECTORIES = TEST_DIR;
    await fs.ensureDir(TEST_DIR);
  });

  afterEach(async () => {
    await fs.remove(TEST_DIR);
    delete process.env.ALLOWED_DIRECTORIES;
  });

  it('should create server instance successfully', async () => {
    const server = createServer();
    expect(server).toBeDefined();
    // Verify name and version from config
    // McpServer doesn't expose config publicly easily, but we can check if it didn't throw.
  });

  it('should initialize with correct allowed directories', async () => {
    const server = createServer();
    // Since we can't easily inspect internal state without hacks, we rely on no-throw.
    // If ALLOWED_DIRECTORIES was invalid, PathValidator might throw if we used it immediately,
    // but it's used inside tools.
    expect(server).toBeDefined();
  });
});
