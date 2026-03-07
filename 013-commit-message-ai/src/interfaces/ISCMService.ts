export interface ISCMService {
    setCommitMessage(message: string): void;
    getRootPath(): string | undefined;
}
