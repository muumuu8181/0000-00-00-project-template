export interface Commit {
  hash: string;
  message: string;
}

export class GitService {
  private history: Commit[] = [];

  commit(message: string): Commit {
    const commit: Commit = {
      hash: Math.random().toString(16).substr(2, 7),
      message
    };
    this.history.push(commit);
    return commit;
  }

  getHistory(): Commit[] {
    return this.history;
  }
}

export const gitService = new GitService();
