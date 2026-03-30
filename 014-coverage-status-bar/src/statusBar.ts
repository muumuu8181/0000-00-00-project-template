import * as vscode from 'vscode';
import { CoverageData } from './utils/lcovParser';

/**
 * Manages the VS Code Status Bar item for coverage display.
 */
export class CoverageStatusBar {
  private statusBarItem: vscode.StatusBarItem;

  constructor() {
    this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 10);
    this.statusBarItem.command = 'coverage-status-bar.openReport';
    this.statusBarItem.tooltip = 'Click to open coverage report';
  }

  /**
   * Updates the status bar with the given coverage data.
   *
   * @param data - The parsed coverage data.
   * @param activeEditor - The currently active text editor (optional).
   */
  public update(data: CoverageData | null, activeEditor?: vscode.TextEditor): void {
    if (!data) {
      this.statusBarItem.hide();
      return;
    }

    let percentage = data.total;
    let text = `Coverage: ${percentage}%`;
    let tooltip = `Total Coverage: ${percentage}%`;
    let isFileSpecific = false;

    // Check if we should show per-file coverage
    if (activeEditor) {
      const workspaceFolder = vscode.workspace.getWorkspaceFolder(activeEditor.document.uri);

      if (workspaceFolder) {
          const relativePath = vscode.workspace.asRelativePath(activeEditor.document.uri);

          // Try to find a matching file in coverage data
          // Strategy: exact match, or path suffix match (handles relative path diffs)
          let matchedKey = Object.keys(data.files).find(key => key === relativePath);

          if (!matchedKey) {
             matchedKey = Object.keys(data.files).find(key =>
                 relativePath.endsWith(key) || key.endsWith(relativePath)
             );
          }

          if (matchedKey) {
            const fileCoverage = data.files[matchedKey];
            percentage = fileCoverage;
            text = `Coverage: ${percentage}% (File)`;
            tooltip = `File: ${matchedKey}\nCoverage: ${percentage}%\nTotal Project Coverage: ${data.total}%`;
            isFileSpecific = true;
          }
      }
    }

    this.statusBarItem.text = `$(graph) ${text}`;
    this.statusBarItem.tooltip = tooltip;
    this.updateColor(percentage);
    this.statusBarItem.show();
  }

  /**
   * Updates the color of the status bar item based on coverage percentage.
   *
   * @param percentage - The coverage percentage.
   */
  private updateColor(percentage: number): void {
    // Reset background
    this.statusBarItem.backgroundColor = undefined;

    if (percentage >= 80) {
      this.statusBarItem.color = '#33cc33'; // Green
    } else if (percentage >= 50) {
      this.statusBarItem.color = '#ffcc00'; // Yellow
    } else {
      this.statusBarItem.color = '#ff3333'; // Red
      this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
    }
  }

  /**
   * Disposes the status bar item.
   */
  public dispose(): void {
    this.statusBarItem.dispose();
  }
}
