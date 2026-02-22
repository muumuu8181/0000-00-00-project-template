import fs from 'fs-extra';
import { PathValidator } from './path-validator.js';
import { glob } from 'glob';
import path from 'path';

export class FileSystemManager {
  private validator: PathValidator;

  constructor(validator: PathValidator) {
    this.validator = validator;
  }

  async readFile(filePath: string): Promise<string> {
    const safePath = this.validator.validate(filePath);
    return await fs.readFile(safePath, 'utf-8');
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    const safePath = this.validator.validate(filePath);
    await fs.outputFile(safePath, content);
  }

  async deleteFile(filePath: string): Promise<void> {
    const safePath = this.validator.validate(filePath);
    await fs.remove(safePath);
  }

  async listDirectory(dirPath: string): Promise<string[]> {
    const safePath = this.validator.validate(dirPath);
    return await fs.readdir(safePath);
  }

  async listDirectoryDetailed(
    dirPath: string,
  ): Promise<{ name: string; isDirectory: boolean; size: number; mtime: Date }[]> {
    const safePath = this.validator.validate(dirPath);
    const entries = await fs.readdir(safePath, { withFileTypes: true });

    // We need detailed stats, readdir withFileTypes only gives type.
    // To get size and mtime, we need stat.
    const results = await Promise.all(
      entries.map(async (entry) => {
        try {
          const fullPath = path.join(safePath, entry.name);
          const stats = await fs.stat(fullPath);
          return {
            name: entry.name,
            isDirectory: entry.isDirectory(),
            size: stats.size,
            mtime: stats.mtime,
          };
        } catch (error) {
          return null;
        }
      }),
    );

    return results.filter((r): r is NonNullable<typeof r> => r !== null);
  }

  async searchFiles(dirPath: string, query: string): Promise<string[]> {
    const safePath = this.validator.validate(dirPath);

    // Find all files recursively
    const files = await glob('**/*', {
      cwd: safePath,
      nodir: true,
      absolute: true,
      follow: false, // Don't follow symlinks for security
    });

    const results: string[] = [];
    for (const file of files) {
      try {
        // Double check path security (though glob cwd should handle it)
        this.validator.validate(file);

        const content = await fs.readFile(file, 'utf-8');
        if (content.includes(query)) {
          // Return path relative to the searched directory or absolute?
          // Absolute is clearer.
          results.push(file);
        }
      } catch (error) {
        // Ignore errors (binary files, read permission denied, etc)
        continue;
      }
    }
    return results;
  }

  async setPermissions(filePath: string, mode: string | number): Promise<void> {
    const safePath = this.validator.validate(filePath);
    await fs.chmod(safePath, mode);
  }

  async createDirectory(dirPath: string): Promise<void> {
    const safePath = this.validator.validate(dirPath);
    await fs.ensureDir(safePath);
  }
}
