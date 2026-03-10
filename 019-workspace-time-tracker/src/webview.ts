import * as vscode from 'vscode';
import { Storage } from './storage';

export class DashboardPanel {
    public static currentPanel: DashboardPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];
    private _storage: Storage;

    public static createOrShow(extensionUri: vscode.Uri, storage: Storage) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (DashboardPanel.currentPanel) {
            DashboardPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'workspaceTimeTracker',
            'Time Tracker Dashboard',
            column || vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'resources')]
            }
        );

        DashboardPanel.currentPanel = new DashboardPanel(panel, storage);
    }

    private constructor(panel: vscode.WebviewPanel, storage: Storage) {
        this._panel = panel;
        this._storage = storage;

        this._update();

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'refresh':
                        this._update();
                        return;
                }
            },
            null,
            this._disposables
        );
    }

    public dispose() {
        DashboardPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    private _update() {
        this._panel.title = 'Time Tracker Dashboard';
        this._panel.webview.html = this._getHtmlForWebview();
    }

    private _getHtmlForWebview() {
        const dailySummary = this._storage.getDailySummary(7);
        const projectSummary = this._storage.getProjectSummary(7);

        const dailyLabels = dailySummary.map(d => d.date);
        const dailyData = dailySummary.map(d => Math.round(d.totalDuration / 60)); // minutes

        const projectLabels = projectSummary.map(p => p.project);
        const projectData = projectSummary.map(p => Math.round(p.totalDuration / 60)); // minutes

        const safeJson = (data: any) => JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Time Tracker Dashboard</title>
    <!-- Allow unsafe-inline for simplicity in this template -->
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' https:;">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body { font-family: sans-serif; padding: 20px; }
        .chart-container { position: relative; height: 300px; width: 100%; margin-bottom: 40px; }
        h2 { margin-top: 0; }
    </style>
</head>
<body>
    <h1>Time Tracker Dashboard</h1>

    <div class="chart-container">
        <h2>Daily Activity (Last 7 Days)</h2>
        <canvas id="dailyChart"></canvas>
    </div>

    <div class="chart-container">
        <h2>Project Breakdown (Last 7 Days)</h2>
        <canvas id="projectChart"></canvas>
    </div>

    <script>
        const dailyCtx = document.getElementById('dailyChart').getContext('2d');
        const projectCtx = document.getElementById('projectChart').getContext('2d');

        new Chart(dailyCtx, {
            type: 'bar',
            data: {
                labels: ${safeJson(dailyLabels)},
                datasets: [{
                    label: 'Minutes',
                    data: ${safeJson(dailyData)},
                    backgroundColor: 'rgba(54, 162, 235, 0.5)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

        new Chart(projectCtx, {
            type: 'pie',
            data: {
                labels: ${safeJson(projectLabels)},
                datasets: [{
                    label: 'Minutes',
                    data: ${safeJson(projectData)},
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.5)',
                        'rgba(54, 162, 235, 0.5)',
                        'rgba(255, 206, 86, 0.5)',
                        'rgba(75, 192, 192, 0.5)',
                        'rgba(153, 102, 255, 0.5)',
                        'rgba(255, 159, 64, 0.5)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    </script>
</body>
</html>`;
    }
}
