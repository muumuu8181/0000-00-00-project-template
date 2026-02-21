import { AIService } from '../services/aiService';
import { GitService } from '../services/gitService';
import { ISCMService } from '../interfaces/ISCMService';
import { IMessageService } from '../interfaces/IMessageService';

export class GenerateCommitMessageCommand {
    constructor(
        private scmService: ISCMService,
        private aiService: AIService,
        private messageService: IMessageService,
        private gitServiceFactory: (path: string) => GitService
    ) {}

    async execute(): Promise<void> {
        const repoPath = this.scmService.getRootPath();
        if (!repoPath) {
            this.messageService.showErrorMessage('No git repository found.');
            return;
        }

        const gitService = this.gitServiceFactory(repoPath);

        await this.messageService.withProgress(async () => {
             try {
                if (!(await gitService.isRepo())) {
                    this.messageService.showErrorMessage('Not a valid git repository.');
                    return;
                }

                const diff = await gitService.getStagedDiff();
                if (!diff || diff.trim() === '') {
                    this.messageService.showInformationMessage('No staged changes found.');
                    return;
                }

                const message = await this.aiService.generateCommitMessage(diff);
                this.scmService.setCommitMessage(message);
            } catch (error: any) {
                this.messageService.showErrorMessage(error.message);
            }
        });
    }
}
