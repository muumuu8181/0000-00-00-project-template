import { parseStats } from '../src/parser';
import fs from 'fs-extra';
import path from 'path';

describe('parseStats', () => {
  const tmpDir = path.join(__dirname, 'tmp');

  beforeAll(async () => {
    await fs.ensureDir(tmpDir);
  });

  afterAll(async () => {
    await fs.remove(tmpDir);
  });

  test('parses webpack format', async () => {
    const filePath = path.join(tmpDir, 'webpack.json');
    await fs.writeJson(filePath, { assets: [{ name: 'main.js', size: 100 }] });
    const stats = await parseStats(filePath);
    expect(stats.assets).toHaveLength(1);
    expect(stats.assets[0].name).toBe('main.js');
    expect(stats.assets[0].size).toBe(100);
  });

  test('parses size-limit format', async () => {
    const filePath = path.join(tmpDir, 'size-limit.json');
    await fs.writeJson(filePath, [{ name: 'main.js', size: 100 }]);
    const stats = await parseStats(filePath);
    expect(stats.assets).toHaveLength(1);
    expect(stats.assets[0].name).toBe('main.js');
    expect(stats.assets[0].size).toBe(100);
  });

  test('throws on missing file', async () => {
    // We expect the path to be invalid, so we don't create it
    const missingPath = path.join(tmpDir, 'non-existent.json');
    await expect(parseStats(missingPath)).rejects.toThrow(/File not found/);
  });

  test('throws on invalid format', async () => {
    const filePath = path.join(tmpDir, 'invalid.json');
    await fs.writeJson(filePath, { invalid: true });
    await expect(parseStats(filePath)).rejects.toThrow(/Unknown stats format/);
  });
});
