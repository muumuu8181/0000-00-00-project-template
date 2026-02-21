import {
  App,
  Editor,
  EditorPosition,
  EditorSuggest,
  EditorSuggestContext,
  EditorSuggestTriggerInfo,
  TFile,
} from 'obsidian';
import type SmartLinkSuggesterPlugin from '../main';
import { Recommendation } from '../types';

export class LinkSuggester extends EditorSuggest<Recommendation> {
  private plugin: SmartLinkSuggesterPlugin;

  constructor(app: App, plugin: SmartLinkSuggesterPlugin) {
    super(app);
    this.plugin = plugin;
  }

  onTrigger(
    cursor: EditorPosition,
    editor: Editor,
    file: TFile | null,
  ): EditorSuggestTriggerInfo | null {
    if (!file) return null;

    // Trigger on `[[`
    const line = editor.getLine(cursor.line);
    const sub = line.substring(0, cursor.ch);

    // Check for `[[` at the end or `[[query`
    const match = sub.match(/\[\[([^\]]*)$/);
    if (match) {
      return {
        start: { line: cursor.line, ch: match.index! + 2 },
        end: cursor,
        query: match[1],
      };
    }
    return null;
  }

  getSuggestions(context: EditorSuggestContext): Recommendation[] | Promise<Recommendation[]> {
    const query = context.query;
    const currentFile = context.file;

    return this.plugin.getRecommendations(query, currentFile);
  }

  renderSuggestion(recommendation: Recommendation, el: HTMLElement): void {
    const div = el.createDiv({ cls: 'smart-link-suggestion' });
    const title = div.createDiv({ cls: 'suggestion-title' });
    title.setText(recommendation.path.replace('.md', ''));

    const score = div.createDiv({ cls: 'suggestion-score' });
    score.setText(`Score: ${(recommendation.score * 100).toFixed(0)}%`);
    score.style.fontSize = '0.8em';
    score.style.color = 'var(--text-muted)';

    if (recommendation.reason) {
      const reason = div.createDiv({ cls: 'suggestion-reason' });
      reason.setText(recommendation.reason);
      reason.style.fontSize = '0.7em';
      reason.style.fontStyle = 'italic';
    }
  }

  selectSuggestion(recommendation: Recommendation, _evt: MouseEvent | KeyboardEvent): void {
    if (!this.context) return;

    const { editor, start, end } = this.context;
    const linkText = recommendation.path.replace('.md', '');
    editor.replaceRange(`[[${linkText}]]`, { line: start.line, ch: start.ch - 2 }, end);

    const newCursor = {
      line: start.line,
      ch: (start.ch - 2) + linkText.length + 4
    };
    editor.setCursor(newCursor);
  }
}
