import { BaseScanner } from './base';
import { DependencyInfo } from '../types';
import path from 'path';
import fs from 'fs/promises';
import type { ModuleInfos } from 'license-checker-rseidelsohn';

export class NpmScanner extends BaseScanner {
  async isApplicable(scanPath: string): Promise<boolean> {
    try {
      await fs.access(path.join(scanPath, 'package.json'));
      return true;
    } catch {
      return false;
    }
  }

  async scan(scanPath: string): Promise<DependencyInfo[]> {
    // Dynamic import for ESM module
    const checker = await import('license-checker-rseidelsohn');

    return new Promise((resolve, reject) => {
      checker.init(
        {
          start: scanPath,
          production: true,
        },
        (err: Error | null, packages: ModuleInfos) => {
          if (err) {
            return reject(err);
          }

          const results: DependencyInfo[] = Object.entries(packages).map(
            ([key, val]) => {
              // license-checker returns key as "name@version"
              // Handle scoped packages like @scope/pkg@1.2.3
              const lastAt = key.lastIndexOf('@');
              const name = lastAt > 0 ? key.slice(0, lastAt) : key;
              const version = lastAt > 0 ? key.slice(lastAt + 1) : undefined;

              return {
                name,
                version,
                licenses: val.licenses || 'UNKNOWN',
                path: val.path || '',
                licenseFile: val.licenseFile,
                repository: val.repository,
                publisher: val.publisher,
                email: val.email,
                url: val.url,
              };
            }
          );
          resolve(results);
        }
      );
    });
  }
}
