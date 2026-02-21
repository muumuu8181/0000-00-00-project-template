import { App, TFile } from 'obsidian';
import { TagService } from './core/TagService';

export class ObsidianTagService implements TagService {
  constructor(private app: App) {}

  async getTags(): Promise<string[]> {
    // @ts-expect-error: getTags is not always in public type defs depending on version, but standard
    const tagRecord = this.app.metadataCache.getTags();
    return Object.keys(tagRecord || {});
  }

  async renameTag(oldPath: string, newPath: string): Promise<void> {
    const files = this.app.vault.getMarkdownFiles();
    for (const file of files) {
      await this.processFile(file, oldPath, newPath);
    }
  }

  private async processFile(file: TFile, oldTag: string, newTag: string) {
    const content = await this.app.vault.read(file);

    const escapeRegExp = (string: string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    const oldTagClean = oldTag.startsWith('#') ? oldTag : '#' + oldTag;
    const newTagClean = newTag.startsWith('#') ? newTag : '#' + newTag;

    // Match oldTag followed by delimiter or end of string
    const pattern = new RegExp(`${escapeRegExp(oldTagClean)}(?=[\\s\\/]|$|[^\\w\\-])`, 'g');

    const newContent = content.replace(pattern, newTagClean);

    if (newContent !== content) {
      await this.app.vault.modify(file, newContent);
    }
  }

  async deleteTag(path: string): Promise<void> {
    console.log('Delete not implemented', path);
  }

  async openTag(path: string): Promise<void> {
    console.log('Open not implemented', path);
  }
}
