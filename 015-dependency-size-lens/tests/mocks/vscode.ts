
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

export class Position {
  constructor(public line: number, public character: number) {}
}

export class Range {
  constructor(public start: Position, public end: Position) {}
}

export class CodeLens {
  command: any;
  constructor(public range: Range, command?: any) {
    this.command = command;
  }
}

export class EventEmitter<T> {
  event = (listener: (e: T) => any) => {
    return { dispose: () => {} };
  };
  fire(data?: T) {}
}

export enum TreeItemCollapsibleState {
  None = 0,
  Collapsed = 1,
  Expanded = 2,
}

export class TreeItem {
  constructor(public label: string, public collapsibleState?: TreeItemCollapsibleState) {}
}

export const window = {
  createOutputChannel: (name: string) => ({
    appendLine: (value: string) => {},
    show: () => {},
    dispose: () => {},
  }),
  showErrorMessage: (message: string) => Promise.resolve(),
  showInformationMessage: (message: string) => Promise.resolve(),
};

export const workspace = {
  getConfiguration: (section?: string) => ({
    get: (key: string, defaultValue?: any) => defaultValue,
    update: (key: string, value: any) => Promise.resolve(),
  }),
  onDidChangeConfiguration: (listener: any) => ({ dispose: () => {} }),
};

export const commands = {
  registerCommand: (command: string, callback: (...args: any[]) => any) => ({
    dispose: () => {},
  }),
  executeCommand: (command: string, ...rest: any[]) => Promise.resolve(),
};

export const languages = {
  registerCodeLensProvider: (selector: any, provider: any) => ({
    dispose: () => {},
  }),
};

export class Uri {
  static file(path: string) {
    return new Uri(path);
  }
  static parse(path: string) {
    return new Uri(path);
  }
  constructor(public fsPath: string) {}
}

export class CancellationTokenSource {
  token = { isCancellationRequested: false, onCancellationRequested: (e: any) => ({ dispose: () => {} }) };
  cancel() {}
  dispose() {}
}

export const OverviewRulerLane = {
  Left: 1,
  Center: 2,
  Right: 4,
  Full: 7,
};

export const DiagnosticSeverity = {
  Error: 0,
  Warning: 1,
  Information: 2,
  Hint: 3,
};
