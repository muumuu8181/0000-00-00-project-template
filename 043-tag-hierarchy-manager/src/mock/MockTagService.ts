import { TagService } from '../core/TagService';

export class MockTagService implements TagService {
  private tags: string[] = [
    '#work',
    '#work/project1',
    '#work/project2',
    '#personal',
    '#personal/hobby',
    '#personal/hobby/reading',
    '#ideas'
  ];

  async getTags(): Promise<string[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...this.tags];
  }

  async renameTag(oldPath: string, newPath: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`Mock: renaming ${oldPath} to ${newPath}`);

    const oldPrefix = oldPath;
    const newPrefix = newPath;

    this.tags = this.tags.map(tag => {
      if (tag === oldPrefix) return newPrefix;
      if (tag.startsWith(oldPrefix + '/')) {
        return newPrefix + tag.slice(oldPrefix.length);
      }
      return tag;
    });
  }

  async deleteTag(path: string): Promise<void> {
    this.tags = this.tags.filter(t => t !== path && !t.startsWith(path + '/'));
  }

  async openTag(path: string): Promise<void> {
    console.log(`Mock: opening tag ${path}`);
  }
}
