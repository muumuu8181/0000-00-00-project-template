import * as vscode from 'vscode';
import { ScanResult } from '../core/types';

export class HeatmapPanel {
    public static currentPanel: HeatmapPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri, data: ScanResult[]) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (HeatmapPanel.currentPanel) {
            HeatmapPanel.currentPanel._panel.reveal(column);
            HeatmapPanel.currentPanel.update(data);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'todoDensityHeatmap',
            'TODO Heatmap',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
            }
        );

        HeatmapPanel.currentPanel = new HeatmapPanel(panel, extensionUri, data);
    }

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, data: ScanResult[]) {
        this._panel = panel;
        this._extensionUri = extensionUri;

        this.update(data);

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.webview.onDidReceiveMessage(
            async message => {
                switch (message.command) {
                    case 'openFile':
                        this.openFile(message.fsPath, message.line, message.col);
                        return;
                    case 'exportSvg':
                        await this.exportSvg(message.svg);
                        return;
                }
            },
            null,
            this._disposables
        );
    }

    public update(data: ScanResult[]) {
        this._panel.webview.html = this._getHtmlForWebview(this._panel.webview, data);
    }

    private openFile(fsPath: string, line: number, col: number) {
        const uri = vscode.Uri.file(fsPath);
        vscode.window.showTextDocument(uri, {
            selection: new vscode.Range(line, col, line, col)
        });
    }

    private async exportSvg(content: string) {
        const uri = await vscode.window.showSaveDialog({
            filters: {
                svg: ['svg']
            },
            saveLabel: 'Export Heatmap'
        });

        if (uri) {
            const xml = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n` + content;
            const buffer = Buffer.from(xml, 'utf-8');
            await vscode.workspace.fs.writeFile(uri, buffer);
            vscode.window.showInformationMessage(`Heatmap exported to ${uri.fsPath}`);
        }
    }

    public dispose() {
        HeatmapPanel.currentPanel = undefined;

        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview, data: ScanResult[]) {
        const scriptPathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'main.js');
        const scriptUri = webview.asWebviewUri(scriptPathOnDisk);

        const stylePathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'style.css');
        const styleUri = webview.asWebviewUri(stylePathOnDisk);

        const d3PathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'd3.min.js');
        const d3Uri = webview.asWebviewUri(d3PathOnDisk);

        const safeData = data.map(d => ({
            relativePath: d.relativePath,
            fsPath: d.uri.fsPath,
            comments: d.comments
        }));

        // Securely serialize JSON to prevent XSS via script tag injection
        const jsonData = JSON.stringify(safeData).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src ${webview.cspSource} 'unsafe-inline';">
            <link href="${styleUri}" rel="stylesheet">
            <script src="${d3Uri}"></script>
            <title>TODO Density Heatmap</title>
        </head>
        <body>
            <div id="controls">
                <button id="exportBtn">Export SVG</button>
            </div>
            <div id="chart"></div>
            <script>
                const vscode = acquireVsCodeApi();
                const data = ${jsonData};
            </script>
            <script src="${scriptUri}"></script>
        </body>
        </html>`;
    }
}
