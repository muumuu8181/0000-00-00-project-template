import * as vscode from 'vscode';
import { GenerateCommitMessageCommand } from './commands/generateCommitMessage';
import { VSCodeSCMService } from './adapters/vscodeSCMService';
import { VSCodeMessageService } from './adapters/vscodeMessageService';
import { VSCodeConfigProvider } from './adapters/vscodeConfigProvider';
import { ConfigurationService } from './services/configService';
import { AIService } from './services/aiService';
import { GitService } from './services/gitService';

export function activate(context: vscode.ExtensionContext) {
    const disposable = vscode.commands.registerCommand('commit-message-ai.generate', async () => {
        const scmService = new VSCodeSCMService();
        const messageService = new VSCodeMessageService();
        const configProvider = new VSCodeConfigProvider();
        const configService = new ConfigurationService(configProvider);
        const aiService = new AIService(configService);
        const gitServiceFactory = (path: string) => new GitService(path);

        const command = new GenerateCommitMessageCommand(
            scmService,
            aiService,
            messageService,
            gitServiceFactory
        );

        await command.execute();
    });

    context.subscriptions.push(disposable);
}

// eslint-disable-next-line @typescript-eslint/no-empty-function
export function deactivate() {}
