import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { parseLcov, CoverageData } from './utils/lcovParser';
import { CoverageStatusBar } from './statusBar';

let coverageStatusBar: CoverageStatusBar;
let coverageData: CoverageData | null = null;

export function activate(context: vscode.ExtensionContext) {
  console.log('Congratulations, your extension "coverage-status-bar" is now active!');

  coverageStatusBar = new CoverageStatusBar();
  context.subscriptions.push(coverageStatusBar);

  // Initial load
  loadCoverageData();

  // Watch for changes in LCOV file
  const lcovPath = getLcovPath();
  const fileWatcher = vscode.workspace.createFileSystemWatcher(lcovPath);

  fileWatcher.onDidChange(() => loadCoverageData());
  fileWatcher.onDidCreate(() => loadCoverageData());
  fileWatcher.onDidDelete(() => {
    coverageData = null;
    coverageStatusBar.update(null);
  });

  context.subscriptions.push(fileWatcher);

  // Update status bar when active editor changes
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      coverageStatusBar.update(coverageData, editor);
    })
  );

  // Register command to open report
  context.subscriptions.push(
    vscode.commands.registerCommand('coverage-status-bar.openReport', () => {
        openCoverageReport();
    })
  );
}

export function deactivate() {}

function getLcovPath(): string {
    const config = vscode.workspace.getConfiguration('coverageStatusBar');
    return config.get<string>('lcovPath', 'coverage/lcov.info');
}

function loadCoverageData() {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
        return;
    }

    const rootPath = workspaceFolders[0].uri.fsPath;
    const lcovRelativePath = getLcovPath();
    const lcovAbsolutePath = path.join(rootPath, lcovRelativePath);

    fs.readFile(lcovAbsolutePath, 'utf8', (err, data) => {
        if (err) {
            console.error(`Error reading LCOV file at ${lcovAbsolutePath}:`, err);
            coverageData = null;
            coverageStatusBar.update(null);
            return;
        }

        try {
            coverageData = parseLcov(data);
            coverageStatusBar.update(coverageData, vscode.window.activeTextEditor);
        } catch (parseError) {
            console.error('Error parsing LCOV file:', parseError);
            coverageData = null;
            coverageStatusBar.update(null);
        }
    });
}

function openCoverageReport() {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('No workspace open');
        return;
    }

    const rootPath = workspaceFolders[0].uri.fsPath;
    // Assume standard 'coverage/lcov-report/index.html' structure or similar
    // We can try to guess based on lcovPath
    const lcovRelativePath = getLcovPath();
    const coverageDir = path.dirname(lcovRelativePath);

    // Common report paths
    const potentialReportPaths = [
        path.join(coverageDir, 'lcov-report', 'index.html'),
        path.join(coverageDir, 'index.html'),
        'coverage/lcov-report/index.html',
        'coverage/index.html'
    ];

    let reportUri: vscode.Uri | null = null;

    for (const reportPath of potentialReportPaths) {
        const fullPath = path.join(rootPath, reportPath);
        if (fs.existsSync(fullPath)) {
            reportUri = vscode.Uri.file(fullPath);
            break;
        }
    }

    if (reportUri) {
        // Open in external browser or internal preview
        // For simple reports, opening in external browser is safest, but internal is nicer.
        // vscode.env.openExternal(reportUri);

        // Let's try to open inside VS Code using built-in preview if possible, or simple open.
        // Opening HTML directly in editor often shows code, not preview.
        // vscode.commands.executeCommand('vscode.previewHtml', reportUri); // Deprecated

        // Safest: Open external
        vscode.env.openExternal(reportUri);
    } else {
        vscode.window.showErrorMessage('Could not find coverage report (index.html)');
    }
}
