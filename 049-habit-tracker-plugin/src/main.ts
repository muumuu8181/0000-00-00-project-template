import { Plugin, MarkdownPostProcessorContext } from 'obsidian';
import { HabitRenderChild } from './ui/HabitRenderChild';

export default class HabitTrackerPlugin extends Plugin {
  async onload() {
    console.log('Loading Habit Tracker Plugin');

    this.registerMarkdownCodeBlockProcessor('habit-tracker', (source, el, ctx) => {
      const child = new HabitRenderChild(this.app, el, ctx);
      ctx.addChild(child);
      // Wait for the child to be loaded by Obsidian's lifecycle management
      child.load();
    });
  }

  onunload() {
    console.log('Unloading Habit Tracker Plugin');
  }
}
