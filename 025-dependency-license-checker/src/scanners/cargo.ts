import { BaseScanner } from './base';
import { DependencyInfo } from '../types';
import { exec } from 'child_process';
import util from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = util.promisify(exec);

export class CargoScanner extends BaseScanner {
  async isApplicable(scanPath: string): Promise<boolean> {
    const hasCargoToml = await fs.access(path.join(scanPath, 'Cargo.toml')).then(() => true).catch(() => false);

    if (hasCargoToml) {
      try {
        await execAsync('cargo license --help');
        return true;
      } catch {
        console.warn('Rust project detected but "cargo-license" not found in PATH. Skipping Cargo scan.');
        return false;
      }
    }
    return false;
  }

  async scan(scanPath: string): Promise<DependencyInfo[]> {
    try {
      const { stdout } = await execAsync('cargo license --json', {
        cwd: scanPath,
        maxBuffer: 1024 * 1024 * 10, // 10MB
      });

      const packages = JSON.parse(stdout);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return packages.map((pkg: any) => ({
        name: pkg.name,
        version: pkg.version,
        licenses: pkg.license || 'UNKNOWN',
        path: '',
        repository: pkg.repository,
        url: pkg.repository,
      }));
    } catch (error) {
      throw new Error(`Failed to scan cargo dependencies: ${error}`);
    }
  }
}
