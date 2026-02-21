import { expect } from 'chai';
import { ConfigurationService, ConfigProvider } from '../../src/services/configService';

class MockConfigProvider implements ConfigProvider {
    private data: Record<string, any>;

    constructor(data: Record<string, any> = {}) {
        this.data = data;
    }

    get<T>(section: string): T | undefined {
        return this.data[section];
    }
}

describe('ConfigurationService', () => {
    it('getApiKey should return the configured key', () => {
        const provider = new MockConfigProvider({ openaiApiKey: 'sk-123' });
        const config = new ConfigurationService(provider);
        expect(config.getApiKey()).to.equal('sk-123');
    });

    it('getModel should return the configured model', () => {
        const provider = new MockConfigProvider({ model: 'gpt-4' });
        const config = new ConfigurationService(provider);
        expect(config.getModel()).to.equal('gpt-4');
    });

    it('getModel should return default if not configured', () => {
        const provider = new MockConfigProvider({});
        const config = new ConfigurationService(provider);
        expect(config.getModel()).to.equal('gpt-3.5-turbo');
    });

    it('getTemplate should return default if not configured', () => {
        const provider = new MockConfigProvider({});
        const config = new ConfigurationService(provider);
        expect(config.getTemplate()).to.contain('Generate a concise conventional commit message');
    });
});
