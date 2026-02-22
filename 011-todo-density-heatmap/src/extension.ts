import * as vscode from 'vscode';
import { TodoTreeProvider } from './ui/todoTreeProvider';
import { HeatmapPanel } from './ui/heatmapPanel';

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "todo-density-heatmap" is now active!');

    const todoProvider = new TodoTreeProvider();

    // Register TreeDataProvider
    vscode.window.registerTreeDataProvider('todo-density-list-view', todoProvider);

    // Initial scan
    todoProvider.refresh();

    // Commands
    context.subscriptions.push(
        vscode.commands.registerCommand('todo-density.refresh', () => todoProvider.refresh())
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('todo-density.showHeatmap', () => {
            const data = todoProvider.getData();
            HeatmapPanel.createOrShow(context.extensionUri, data);
        })
    );

    // Listen to provider updates to update webview
    context.subscriptions.push(
        todoProvider.onDidChangeTreeData(() => {
            if (HeatmapPanel.currentPanel) {
                HeatmapPanel.currentPanel.update(todoProvider.getData());
            }
        })
    );

    // Watch for file changes (Save)
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(() => {
            todoProvider.refresh();
        })
    );
}

export function deactivate() {}
