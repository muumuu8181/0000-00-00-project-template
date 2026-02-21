import * as vscode from 'vscode';
import * as path from 'path';
import { Storage } from './storage';
import { Tracker } from './tracker';
import { DashboardPanel } from './webview';

export function activate(context: vscode.ExtensionContext) {
    console.log('Workspace Time Tracker is now active!');

    // Initialize Storage
    const dbPath = path.join(context.globalStorageUri.fsPath, 'tracker.sqlite');
    let storage: Storage;
    try {
        storage = new Storage(dbPath);
    } catch (error) {
        vscode.window.showErrorMessage('Failed to initialize Time Tracker storage.');
        console.error(error);
        return;
    }

    // Register Storage disposal
    // We push this first so it is disposed LAST (LIFO) - wait, VS Code disposes in reverse order of push?
    // "Subscriptions are disposed in the reverse order of their registration."
    // So if we push storage first, it is disposed last.
    // Wait, let's verify.
    // If I push A, then B.
    // Dispose: B, then A.
    // So I should push Storage disposal FIRST.
    // Then Tracker (which uses Storage) SECOND.
    // Dispose: Tracker (uses Storage, OK), then Storage (closes).

    context.subscriptions.push({ dispose: () => storage.close() });

    // Initialize Tracker
    const tracker = new Tracker(storage);
    context.subscriptions.push(tracker);

    // Register Command
    context.subscriptions.push(
        vscode.commands.registerCommand('workspaceTimeTracker.showDashboard', () => {
            DashboardPanel.createOrShow(context.extensionUri, storage);
        })
    );
}

export function deactivate() {
    // Nothing to do, subscriptions handle disposal
}
