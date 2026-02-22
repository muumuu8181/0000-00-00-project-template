import { BaseScanner } from './base';
import { DependencyInfo } from '../types';
import { exec } from 'child_process';
import util from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = util.promisify(exec);

export class PipScanner extends BaseScanner {
  async isApplicable(scanPath: string): Promise<boolean> {
    const hasReq = await fs.access(path.join(scanPath, 'requirements.txt')).then(() => true).catch(() => false);
    const hasPipfile = await fs.access(path.join(scanPath, 'Pipfile')).then(() => true).catch(() => false);
    const hasPyProject = await fs.access(path.join(scanPath, 'pyproject.toml')).then(() => true).catch(() => false);

    if (hasReq || hasPipfile || hasPyProject) {
      try {
        await execAsync('pip-licenses --version');
        return true;
      } catch {
        // Warn only if verbose? For now, we just skip it as per plan (fail CI if disallowed, but if tool missing, maybe warn?)
        // The prompt says "Fail CI on disallowed licenses". It doesn't explicitly say fail if scanner missing.
        // But for quality, we should probably log it.
        console.warn('Python project detected but "pip-licenses" not found in PATH. Skipping Pip scan.');
        return false;
      }
    }
    return false;
  }

  async scan(scanPath: string): Promise<DependencyInfo[]> {
    try {
      // pip-licenses --format=json --with-urls
      const { stdout } = await execAsync('pip-licenses --format=json --with-urls', {
        cwd: scanPath,
        maxBuffer: 1024 * 1024 * 10, // 10MB
      });

      const packages = JSON.parse(stdout);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return packages.map((pkg: any) => ({
        name: pkg.Name,
        version: pkg.Version,
        licenses: pkg.License || 'UNKNOWN',
        path: '', // Not provided by pip-licenses default JSON
        url: pkg.URL,
      }));
    } catch (error) {
      throw new Error(`Failed to scan pip dependencies: ${error}`);
    }
  }
}
