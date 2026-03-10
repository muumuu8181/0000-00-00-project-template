export interface TagService {
  getTags(): Promise<string[]>;
  renameTag(oldPath: string, newPath: string): Promise<void>;
  deleteTag(path: string): Promise<void>;
  openTag(path: string): Promise<void>;
}
