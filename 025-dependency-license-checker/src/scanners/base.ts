import { DependencyInfo } from '../types';

export abstract class BaseScanner {
  /**
   * Scan dependencies for licenses.
   */
  abstract scan(scanPath: string): Promise<DependencyInfo[]>;

  /**
   * Check if the scanner is applicable for the given path.
   */
  abstract isApplicable(scanPath: string): Promise<boolean>;
}
