import { Plugin, MarkdownPostProcessorContext } from 'obsidian';
import { ReadingProgress } from './ReadingProgress';
import { ProgressBar } from './ProgressBar';

export default class ReadingProgressPlugin extends Plugin {
  async onload() {
    console.log('Loading Reading Progress Tracker plugin');

    this.registerMarkdownCodeBlockProcessor(
      'reading-progress',
      (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
        const cache = this.app.metadataCache.getCache(ctx.sourcePath);

        if (!cache || !cache.frontmatter) {
          el.createEl('div', { text: 'No frontmatter found in this note.' });
          return;
        }

        const data = ReadingProgress.calculate(cache.frontmatter);

        if (!data) {
          el.createEl('div', {
            text: 'Missing "total_pages" or "current_page" in frontmatter.'
          });
          return;
        }

        const progressBar = ProgressBar.create(data);
        el.appendChild(progressBar);
      }
    );
  }

  onunload() {
    console.log('Unloading Reading Progress Tracker plugin');
  }
}
