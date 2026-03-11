import { MarkdownRenderChild, App, MarkdownPostProcessorContext, TFile } from 'obsidian';
import { StreakCalculator } from '../core/StreakCalculator';
import { CalendarSVG } from '../core/CalendarSVG';

export class HabitRenderChild extends MarkdownRenderChild {
  constructor(
    public app: App,
    public containerEl: HTMLElement,
    public ctx: MarkdownPostProcessorContext
  ) {
    super(containerEl);
  }

  onload() {
    this.render();
  }

  render() {
    this.containerEl.empty();
    const file = this.app.vault.getAbstractFileByPath(this.ctx.sourcePath);

    if (!(file instanceof TFile)) {
        this.containerEl.createEl('div', { text: 'Habit Tracker: Cannot resolve file.' });
        return;
    }

    const metadata = this.app.metadataCache.getFileCache(file);
    const habits = metadata?.frontmatter?.['habits'];

    if (!habits) {
      this.containerEl.createEl('div', { text: 'Habit Tracker: No "habits" key found in frontmatter.' });
      return;
    }

    if (!Array.isArray(habits)) {
       this.containerEl.createEl('div', { text: 'Habit Tracker: "habits" must be a list of dates.' });
       return;
    }

    // Normalize dates
    const dateStrings = habits.map((d: unknown) => {
        if (d instanceof Date) return d.toISOString();
        return String(d);
    });

    const streaks = StreakCalculator.calculate(dateStrings, new Date().toISOString());
    const svg = CalendarSVG.generate(dateStrings);

    const wrapper = this.containerEl.createDiv({ cls: 'habit-tracker-container' });

    // Simple styling
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '10px';
    wrapper.style.padding = '10px';
    wrapper.style.border = '1px solid var(--background-modifier-border)';
    wrapper.style.borderRadius = '5px';

    // Stats
    const stats = wrapper.createDiv({ cls: 'habit-stats' });
    stats.style.display = 'flex';
    stats.style.gap = '20px';
    stats.style.fontWeight = 'bold';

    stats.createDiv({ text: `🔥 Current Streak: ${streaks.currentStreak}` });
    stats.createDiv({ text: `🏆 Max Streak: ${streaks.maxStreak}` });
    stats.createDiv({ text: `✅ Total: ${streaks.totalCompletions}` });

    // Calendar
    const calendar = wrapper.createDiv({ cls: 'habit-calendar' });
    calendar.innerHTML = svg;
  }
}
