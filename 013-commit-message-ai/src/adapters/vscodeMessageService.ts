import * as vscode from 'vscode';
import { IMessageService } from '../interfaces/IMessageService';

export class VSCodeMessageService implements IMessageService {
    showErrorMessage(message: string): void {
        vscode.window.showErrorMessage(message);
    }

    showInformationMessage(message: string): void {
        vscode.window.showInformationMessage(message);
    }

    async withProgress<R>(task: (progress: any) => Promise<R>): Promise<R> {
        return vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Generating commit message...",
            cancellable: false
        }, async (progress) => {
            return task(progress);
        });
    }
}
