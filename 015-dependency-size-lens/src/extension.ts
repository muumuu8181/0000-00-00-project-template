
import * as vscode from 'vscode';
import { DependencySizeLensProvider } from './providers/DependencySizeLensProvider';

export function activate(context: vscode.ExtensionContext) {
  const provider = new DependencySizeLensProvider();

  const selectors = [
    { language: 'json', pattern: '**/package.json' },
    { language: 'jsonc', pattern: '**/package.json' },
    // pip-requirements is the language ID used by the popular Python extension or specific requirements extension.
    // If not installed, users might open as Plain Text.
    // We can also target by pattern regardless of language ID if we use just pattern?
    // But registerCodeLensProvider takes DocumentSelector.
    // { scheme: 'file', pattern: '**/*requirements*.txt' } works for any file matching pattern.
    { scheme: 'file', pattern: '**/*requirements*.txt' },
    { scheme: 'file', pattern: '**/Cargo.toml' }
  ];

  context.subscriptions.push(
    vscode.languages.registerCodeLensProvider(selectors, provider)
  );

  console.log('Dependency Size Lens activated');
}

export function deactivate() {}
