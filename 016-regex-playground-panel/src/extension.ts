import * as vscode from 'vscode';
import { RegexEngine } from './core/RegexEngine';
import { getWebviewContent } from './webview/getWebviewContent';

let currentPanel: vscode.WebviewPanel | undefined = undefined;

export function activate(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        vscode.commands.registerCommand('regex-playground.open', () => {
            const column = vscode.window.activeTextEditor
                ? vscode.ViewColumn.Beside
                : vscode.ViewColumn.One;

            if (currentPanel) {
                currentPanel.reveal(column);
                return;
            }

            currentPanel = vscode.window.createWebviewPanel(
                'regexPlayground',
                'Regex Playground',
                column,
                {
                    enableScripts: true,
                    localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'out')]
                }
            );

            currentPanel.webview.html = getWebviewContent(currentPanel.webview);

            currentPanel.webview.onDidReceiveMessage(
                message => {
                    switch (message.command) {
                        case 'analyze':
                            try {
                                const result = RegexEngine.execute(
                                    message.pattern,
                                    message.text,
                                    {
                                        flags: message.flags || 'g',
                                        isPCRE: message.isPCRE || false
                                    }
                                );
                                currentPanel?.webview.postMessage({ command: 'result', data: result });
                            } catch (e: any) {
                                currentPanel?.webview.postMessage({ command: 'result', data: { error: e.message, matches: [] } });
                            }
                            return;
                    }
                },
                undefined,
                context.subscriptions
            );

            currentPanel.onDidDispose(
                () => {
                    currentPanel = undefined;
                },
                null,
                context.subscriptions
            );
        })
    );
}

export function deactivate() {}
