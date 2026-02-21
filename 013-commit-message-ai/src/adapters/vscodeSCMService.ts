import * as vscode from 'vscode';
import { ISCMService } from '../interfaces/ISCMService';

export class VSCodeSCMService implements ISCMService {
    setCommitMessage(message: string): void {
        const gitExtension = vscode.extensions.getExtension('vscode.git');
        if (gitExtension) {
            const git = gitExtension.exports.getAPI(1);
            if (git.repositories.length > 0) {
                // For simplicity, we assume the first repository or active one.
                // In a real extension, we would find the repository relevant to the active editor.
                const repo = git.repositories[0];
                repo.inputBox.value = message;
            }
        }
    }

    getRootPath(): string | undefined {
        // Try to get from Git extension first
        const gitExtension = vscode.extensions.getExtension('vscode.git');
        if (gitExtension) {
            const git = gitExtension.exports.getAPI(1);
            if (git.repositories.length > 0) {
                return git.repositories[0].rootUri.fsPath;
            }
        }

        // Fallback to workspace folder
        if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            return vscode.workspace.workspaceFolders[0].uri.fsPath;
        }

        return undefined;
    }
}
