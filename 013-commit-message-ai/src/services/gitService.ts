import simpleGit, { SimpleGit } from 'simple-git';

export class GitService {
  private git: SimpleGit;

  constructor(repoPath: string, gitInstance?: SimpleGit) {
    this.git = gitInstance || simpleGit(repoPath);
  }

  /**
   * Get the diff of staged files.
   * @returns The diff string.
   */
  async getStagedDiff(): Promise<string> {
    try {
      const diff = await this.git.diff(['--staged']);
      return diff;
    } catch (error: any) {
      throw new Error(`Failed to get staged diff: ${error.message}`);
    }
  }

  /**
   * Check if the directory is a git repository.
   */
  async isRepo(): Promise<boolean> {
      try {
          return await this.git.checkIsRepo();
      } catch (error) {
          return false;
      }
  }
}
