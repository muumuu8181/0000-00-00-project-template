import path from 'path';

export class PathValidator {
  private allowedDirs: string[];

  constructor(allowedDirsEnv: string | undefined = process.env.ALLOWED_DIRECTORIES) {
    if (allowedDirsEnv && allowedDirsEnv.trim().length > 0) {
      this.allowedDirs = allowedDirsEnv.split(',').map((d) => path.resolve(d.trim()));
    } else {
      this.allowedDirs = [process.cwd()];
    }
  }

  /**
   * Validates if the given path is within the allowed directories.
   * Returns the resolved absolute path if valid, otherwise throws an error.
   */
  validate(targetPath: string): string {
    const resolvedPath = path.resolve(targetPath);
    const isAllowed = this.allowedDirs.some((allowed) => {
      return resolvedPath === allowed || resolvedPath.startsWith(allowed + path.sep);
    });

    if (!isAllowed) {
      throw new Error(
        `Access denied: Path '${targetPath}' is outside allowed directories: ${this.allowedDirs.join(
          ', ',
        )}`,
      );
    }
    return resolvedPath;
  }
}
