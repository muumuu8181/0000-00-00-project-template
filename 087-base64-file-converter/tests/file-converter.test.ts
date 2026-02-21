import { describe, it, expect, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileToBase64String, streamFileToBase64File, streamBase64FileToFile } from '../src/utils/file-converter';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'base64-converter-test-'));

describe('File Converter', () => {
  afterAll(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('fileToBase64String should convert file to base64 string', async () => {
    const filePath = path.join(tmpDir, 'test.txt');
    fs.writeFileSync(filePath, 'Hello World');
    const result = await fileToBase64String(filePath);
    expect(result).toBe('SGVsbG8gV29ybGQ=');
  });

  it('streamFileToBase64File should convert file to base64 file', async () => {
    const inputPath = path.join(tmpDir, 'input.txt');
    const outputPath = path.join(tmpDir, 'output.b64');
    fs.writeFileSync(inputPath, 'Hello World');

    await streamFileToBase64File(inputPath, outputPath);

    const content = fs.readFileSync(outputPath, 'utf8');
    expect(content).toBe('SGVsbG8gV29ybGQ=');
  });

  it('streamBase64FileToFile should convert base64 file to file', async () => {
    const inputPath = path.join(tmpDir, 'input.b64');
    const outputPath = path.join(tmpDir, 'output.txt');
    fs.writeFileSync(inputPath, 'SGVsbG8gV29ybGQ=');

    await streamBase64FileToFile(inputPath, outputPath);

    const content = fs.readFileSync(outputPath, 'utf8');
    expect(content).toBe('Hello World');
  });

  it('streamBase64FileToFile should handle whitespace', async () => {
    const inputPath = path.join(tmpDir, 'input-ws.b64');
    const outputPath = path.join(tmpDir, 'output-ws.txt');
    fs.writeFileSync(inputPath, 'SGVsbG8g\n V29ybGQ=');

    await streamBase64FileToFile(inputPath, outputPath);

    const content = fs.readFileSync(outputPath, 'utf8');
    expect(content).toBe('Hello World');
  });
});
