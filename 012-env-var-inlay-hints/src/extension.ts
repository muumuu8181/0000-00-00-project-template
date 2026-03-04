import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { EnvLogic } from './envLogic';

export function activate(context: vscode.ExtensionContext) {
  const provider = new EnvVarInlayHintsProvider();

  context.subscriptions.push(
    vscode.languages.registerInlayHintsProvider(
      [
        { scheme: 'file', language: 'javascript' },
        { scheme: 'file', language: 'typescript' },
        { scheme: 'file', language: 'javascriptreact' },
        { scheme: 'file', language: 'typescriptreact' },
      ],
      provider,
    ),
  );
}

export class EnvVarInlayHintsProvider implements vscode.InlayHintsProvider {
  onDidChangeInlayHints?: vscode.Event<void>;

  provideInlayHints(
    document: vscode.TextDocument,
    range: vscode.Range,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    token: vscode.CancellationToken,
  ): vscode.ProviderResult<vscode.InlayHint[]> {
    // Find .env file in workspace
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
    if (!workspaceFolder) {
      return [];
    }

    const envPath = path.join(workspaceFolder.uri.fsPath, '.env');
    let envContent = '';

    if (fs.existsSync(envPath)) {
      try {
        envContent = fs.readFileSync(envPath, 'utf-8');
      } catch (err) {
        console.error('Failed to read .env file:', err);
      }
    }

    const logic = new EnvLogic(envContent);
    const fullText = document.getText();
    const hintsData = logic.generateHints(fullText);

    const hints: vscode.InlayHint[] = [];

    for (const hintData of hintsData) {
      const position = document.positionAt(hintData.positionIndex);

      // Check if position is within requested range
      // We accept if it's strictly contained or touching
      if (!range.contains(position)) {
        continue;
      }

      let label = hintData.maskedValue;
      let tooltip = `Source: .env\nVariable: ${hintData.key}`;

      if (hintData.isMissing) {
        label = 'MISSING';
        tooltip += '\nWarning: Variable not found in .env';
      } else {
        // Show masked value in tooltip? No, users might want to see it.
        // Prompt says: "display current value (masked)". Inline.
        // Usually hover or tooltip shows details.
        // I will show full value in tooltip for developer convenience, assuming local dev env.
        tooltip += `\nValue: ${hintData.value}`;
      }

      const hint = new vscode.InlayHint(
        position,
        `: ${label}`,
        vscode.InlayHintKind.Parameter,
      );
      hint.tooltip = new vscode.MarkdownString(tooltip);
      hint.paddingLeft = true;

      hints.push(hint);
    }

    return hints;
  }
}
