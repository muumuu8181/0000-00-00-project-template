/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

export class App {
  vault: any = {
    getMarkdownFiles: () => [],
    read: () => Promise.resolve(''),
    on: () => {},
  };
  workspace: any = {
    onLayoutReady: (cb: any) => cb(),
  };
  metadataCache: any = {
    getFileCache: () => ({}),
    getFirstLinkpathDest: () => null,
  };
}

export class Plugin {
  app: App;
  settings: any = {};
  constructor(app: App) { this.app = app; }
  registerEditorSuggest() {}
  registerEvent() {}
  addSettingTab() {}
  loadData() { return Promise.resolve({}); }
  saveData() { return Promise.resolve(); }
}

export class PluginSettingTab {
  constructor(app: App, plugin: Plugin) {}
  display() {}
}

export class Setting {
  constructor(containerEl: HTMLElement) {}
  setName() { return this; }
  setDesc() { return this; }
  addSlider() { return this; }
  addToggle() { return this; }
  setLimits() { return this; }
  setValue() { return this; }
  setDynamicTooltip() { return this; }
  onChange() { return this; }
}

export class EditorSuggest {
  app: App;
  context: any;
  constructor(app: App) { this.app = app; }
}

export class TFile {
  path: string;
  extension: string;
  constructor(path: string) { this.path = path; this.extension = 'md'; }
}

export interface EditorPosition {
  line: number;
  ch: number;
}

export interface EditorSuggestContext {
  editor: any;
  file: TFile;
  query: string;
  start: EditorPosition;
  end: EditorPosition;
}

export interface EditorSuggestTriggerInfo {
  start: EditorPosition;
  end: EditorPosition;
  query: string;
}

export interface Editor {
  getLine(line: number): string;
  getCursor(): EditorPosition;
  replaceRange(replacement: string, start: EditorPosition, end?: EditorPosition): void;
  setCursor(pos: EditorPosition): void;
}
