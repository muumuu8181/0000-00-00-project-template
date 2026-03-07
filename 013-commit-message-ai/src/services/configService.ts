export interface ConfigProvider {
    get<T>(section: string): T | undefined;
}

export class ConfigurationService {
    constructor(private provider: ConfigProvider) {}

    getApiKey(): string | undefined {
        return this.provider.get<string>('openaiApiKey');
    }

    getModel(): string {
        return this.provider.get<string>('model') || 'gpt-3.5-turbo';
    }

    getTemplate(): string {
        return this.provider.get<string>('template') || 'Generate a concise conventional commit message for the following diff.';
    }
}
