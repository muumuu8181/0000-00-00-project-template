import * as vscode from 'vscode';

export function getWebviewContent(webview: vscode.Webview): string {
  const nonce = getNonce();

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
    <title>Regex Playground</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            padding: 20px;
            color: var(--vscode-editor-foreground);
            background-color: var(--vscode-editor-background);
        }
        .container {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        .input-group {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        label {
            font-weight: bold;
            font-size: 0.9em;
            color: var(--vscode-descriptionForeground);
        }
        input, textarea {
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            padding: 8px;
            font-family: 'Consolas', 'Courier New', monospace;
            border-radius: 2px;
        }
        input:focus, textarea:focus {
            outline: 1px solid var(--vscode-focusBorder);
        }
        textarea {
            min-height: 100px;
            resize: vertical;
        }
        .controls {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        .toggle-switch {
            display: flex;
            align-items: center;
            gap: 5px;
            font-size: 0.9em;
            cursor: pointer;
        }
        #result-container {
            margin-top: 10px;
            padding: 10px;
            background-color: var(--vscode-editor-inactiveSelectionBackground);
            /* Fallback or specific color needed for contrast */
            border: 1px solid var(--vscode-panel-border);
            border-radius: 4px;
            min-height: 50px;
            white-space: pre-wrap;
            font-family: 'Consolas', 'Courier New', monospace;
        }
        .match {
            background-color: var(--vscode-editor-findMatchHighlightBackground);
            border: 1px solid var(--vscode-editor-findMatchHighlightBorder);
            border-radius: 2px;
        }
        .match:hover {
            background-color: var(--vscode-editor-findMatchBackground);
        }
        .group-highlight {
            background-color: rgba(255, 255, 0, 0.3); /* Simple highlight for groups */
        }
        .error {
            color: var(--vscode-errorForeground);
            font-weight: bold;
            margin-top: 5px;
        }
        .info {
            font-size: 0.8em;
            color: var(--vscode-descriptionForeground);
            margin-top: 5px;
        }
        .match-details {
            margin-top: 10px;
            border-top: 1px solid var(--vscode-panel-border);
            padding-top: 10px;
        }
        .match-item {
            margin-bottom: 5px;
            padding: 5px;
            background-color: var(--vscode-list-hoverBackground);
            border-radius: 3px;
        }
        .group-item {
            margin-left: 15px;
            font-size: 0.9em;
            color: var(--vscode-textPreformat-foreground);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="input-group">
            <label for="pattern">Regex Pattern</label>
            <div style="display: flex; gap: 5px;">
                <input type="text" id="pattern" placeholder="e.g. \d+" style="flex-grow: 1;">
                <input type="text" id="flags" placeholder="g" style="width: 50px;" value="g">
            </div>
        </div>

        <div class="controls">
             <label class="toggle-switch">
                <input type="checkbox" id="pcre-toggle">
                <span>PCRE Mode (Strict Check)</span>
            </label>
            <span id="engine-status" class="info">Engine: JavaScript (ES2022)</span>
        </div>

        <div class="input-group">
            <label for="text">Test String</label>
            <textarea id="text" placeholder="Enter text to match..."></textarea>
        </div>

        <div class="input-group">
            <label>Result</label>
            <div id="error-message" class="error"></div>
            <div id="result-container"></div>
        </div>

        <div class="match-details">
            <label>Match Details</label>
            <div id="match-list"></div>
        </div>
    </div>

    <script nonce="${nonce}">
        const vscode = acquireVsCodeApi();
        const patternInput = document.getElementById('pattern');
        const flagsInput = document.getElementById('flags');
        const textInput = document.getElementById('text');
        const pcreToggle = document.getElementById('pcre-toggle');
        const resultContainer = document.getElementById('result-container');
        const errorMessage = document.getElementById('error-message');
        const matchList = document.getElementById('match-list');
        const engineStatus = document.getElementById('engine-status');

        let state = vscode.getState() || { pattern: '', flags: 'g', text: '', isPCRE: false };

        // Restore state
        patternInput.value = state.pattern;
        flagsInput.value = state.flags;
        textInput.value = state.text;
        pcreToggle.checked = state.isPCRE;
        updateEngineStatus();

        function updateState() {
            state = {
                pattern: patternInput.value,
                flags: flagsInput.value,
                text: textInput.value,
                isPCRE: pcreToggle.checked
            };
            vscode.setState(state);
            triggerAnalyze();
        }

        function triggerAnalyze() {
            vscode.postMessage({
                command: 'analyze',
                pattern: patternInput.value,
                flags: flagsInput.value,
                text: textInput.value,
                isPCRE: pcreToggle.checked
            });
        }

        function updateEngineStatus() {
            engineStatus.textContent = pcreToggle.checked ? 'Engine: PCRE (Simulated/Strict)' : 'Engine: JavaScript (ES2022)';
        }

        patternInput.addEventListener('input', updateState);
        flagsInput.addEventListener('input', updateState);
        textInput.addEventListener('input', updateState);
        pcreToggle.addEventListener('change', () => {
            updateEngineStatus();
            updateState();
        });

        // Debounce logic could be added here, but for now direct updates are fine for small texts.

        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.command) {
                case 'result':
                    renderResult(message.data);
                    break;
            }
        });

        function renderResult(data) {
            errorMessage.textContent = data.error || '';
            matchList.innerHTML = '';

            if (data.error) {
                resultContainer.innerHTML = escapeHtml(textInput.value);
                return;
            }

            const text = textInput.value;
            const matches = data.matches;

            if (matches.length === 0) {
                resultContainer.innerHTML = escapeHtml(text);
                matchList.innerHTML = '<div class="info">No matches found.</div>';
                return;
            }

            // Highlight matches in resultContainer
            let lastIndex = 0;
            let html = '';

            // We need to handle overlapping matches or just sequential ones.
            // JS Regex 'g' matches are sequential and non-overlapping.

            matches.forEach((match, idx) => {
                // Text before match
                html += escapeHtml(text.substring(lastIndex, match.start));

                // Match content
                html += \`<span class="match" title="Match \${idx + 1}">\${escapeHtml(match.content)}</span>\`;

                lastIndex = match.end;

                // Add to match list details
                const div = document.createElement('div');
                div.className = 'match-item';
                let groupsHtml = '';
                match.groups.forEach(g => {
                    groupsHtml += \`<div class="group-item">Group \${g.name}: "\${escapeHtml(g.content)}" [\${g.start}-\${g.end}]</div>\`;
                });
                div.innerHTML = \`<strong>Match \${idx + 1}</strong>: "\${escapeHtml(match.content)}" [\${match.start}-\${match.end}]\${groupsHtml}\`;
                matchList.appendChild(div);
            });

            // Text after last match
            html += escapeHtml(text.substring(lastIndex));

            resultContainer.innerHTML = html;
        }

        function escapeHtml(unsafe) {
            return unsafe
                 .replace(/&/g, "&amp;")
                 .replace(/</g, "&lt;")
                 .replace(/>/g, "&gt;")
                 .replace(/"/g, "&quot;")
                 .replace(/'/g, "&#039;");
        }

        // Initial trigger
        if (state.pattern) {
            triggerAnalyze();
        }
    </script>
</body>
</html>`;
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
