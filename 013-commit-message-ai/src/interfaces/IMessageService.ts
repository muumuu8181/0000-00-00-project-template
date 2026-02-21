export interface IMessageService {
    showErrorMessage(message: string): void;
    showInformationMessage(message: string): void;
    withProgress<R>(task: (progress: any) => Promise<R>): Promise<R>;
}
