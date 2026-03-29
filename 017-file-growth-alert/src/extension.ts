import * as vscode from 'vscode';
import * as fs from 'fs';
import { FileGrowthMonitor, FileSizeCheckResult } from './monitor';

let statusBarItem: vscode.StatusBarItem;
let diagnosticCollection: vscode.DiagnosticCollection;
let monitor: FileGrowthMonitor;

export function activate(context: vscode.ExtensionContext) {
  // Initialize config
  const config = vscode.workspace.getConfiguration('fileGrowthAlert');
  const maxHistorySize = config.get<number>('maxHistorySize') || 10;
  const growthThreshold = config.get<number>('growthThreshold') || 1024;

  monitor = new FileGrowthMonitor(maxHistorySize, growthThreshold);

  // Status Bar
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  context.subscriptions.push(statusBarItem);

  // Diagnostics
  diagnosticCollection = vscode.languages.createDiagnosticCollection('fileGrowth');
  context.subscriptions.push(diagnosticCollection);

  // Save Event
  const onSave = vscode.workspace.onDidSaveTextDocument(async (document) => {
    if (document.uri.scheme !== 'file') {
      return;
    }

    try {
      const stats = await fs.promises.stat(document.uri.fsPath);
      const result = monitor.processFile(document.uri.fsPath, stats.size);

      updateStatusBar(result);
      updateDiagnostics(document.uri, result);
    } catch (err) {
      console.error('Failed to get file stats:', err);
    }
  });

  context.subscriptions.push(onSave);

  // Configuration change listener
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
    if (e.affectsConfiguration('fileGrowthAlert')) {
      const newConfig = vscode.workspace.getConfiguration('fileGrowthAlert');
      const newMaxHistory = newConfig.get<number>('maxHistorySize') || 10;
      const newThreshold = newConfig.get<number>('growthThreshold') || 1024;
      monitor.updateConfig(newMaxHistory, newThreshold);
    }
  }));
}

function updateStatusBar(result: FileSizeCheckResult) {
  const diffSign = result.diff > 0 ? '+' : '';
  const diffText = result.diff !== 0 ? ` (${diffSign}${result.diff}B)` : '';

  // Create a simple text graph of history: e.g. [10, 12, 15]
  // We can show the last 3 changes if available
  const historyPreview = result.history.slice(-3).join(' -> ');

  statusBarItem.text = `File Size: ${result.currentSize}B${diffText}`;
  statusBarItem.tooltip = `History: ${historyPreview}\nAlert Threshold: ${result.isAlert ? 'EXCEEDED' : 'OK'}`;

  if (result.isAlert) {
    statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
  } else {
    statusBarItem.backgroundColor = undefined;
  }

  statusBarItem.show();
}

function updateDiagnostics(uri: vscode.Uri, result: FileSizeCheckResult) {
  diagnosticCollection.delete(uri);

  if (result.isAlert) {
    const diagnostic = new vscode.Diagnostic(
      new vscode.Range(0, 0, 0, 0),
      `File grew by ${result.diff} bytes, exceeding the threshold.`,
      vscode.DiagnosticSeverity.Warning
    );
    diagnostic.source = 'File Growth Alert';
    diagnosticCollection.set(uri, [diagnostic]);
  }
}

export function deactivate() {
  if (statusBarItem) {
    statusBarItem.dispose();
  }
  if (diagnosticCollection) {
    diagnosticCollection.dispose();
  }
}
