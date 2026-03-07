import { expect } from 'chai';
import sinon from 'sinon';
import { AIService, DefaultOpenAIFactory, IOpenAIApi } from '../../src/services/aiService';
import { ConfigurationService } from '../../src/services/configService';

describe('AIService', () => {
    let configStub: sinon.SinonStubbedInstance<ConfigurationService>;
    let factoryStub: sinon.SinonStubbedInstance<DefaultOpenAIFactory>;
    let openaiStub: { createChatCompletion: sinon.SinonStub };
    let aiService: AIService;

    beforeEach(() => {
        configStub = sinon.createStubInstance(ConfigurationService);
        factoryStub = sinon.createStubInstance(DefaultOpenAIFactory);

        // Manual stub for interface
        openaiStub = {
            createChatCompletion: sinon.stub(),
        };

        factoryStub.create.returns(openaiStub as unknown as IOpenAIApi);

        aiService = new AIService(configStub, factoryStub);
    });

    it('generateCommitMessage should return generated message', async () => {
        const diff = 'diff content';
        const expectedMessage = 'feat: added new feature';

        configStub.getApiKey.returns('sk-test-key');
        configStub.getModel.returns('gpt-3.5-turbo');
        configStub.getTemplate.returns('Generate a commit message');

        openaiStub.createChatCompletion.resolves({
            data: {
                choices: [
                    { message: { content: expectedMessage } }
                ]
            }
        });

        const result = await aiService.generateCommitMessage(diff);
        expect(result).to.equal(expectedMessage);

        expect(factoryStub.create.calledWith('sk-test-key')).to.be.true;
        expect(openaiStub.createChatCompletion.calledOnce).to.be.true;
        const callArgs = openaiStub.createChatCompletion.firstCall.args[0];
        expect(callArgs.messages[1].content).to.equal(diff);
    });

    it('should throw error if API key is missing', async () => {
        configStub.getApiKey.returns(undefined);
        try {
            await aiService.generateCommitMessage('diff');
            expect.fail('Should fail');
        } catch (e: any) {
            expect(e.message).to.contain('API Key is not configured');
        }
    });

    it('should handle API errors', async () => {
        configStub.getApiKey.returns('sk-test-key');
        openaiStub.createChatCompletion.rejects(new Error('Rate limit exceeded'));

        try {
            await aiService.generateCommitMessage('diff');
            expect.fail('Should fail');
        } catch (e: any) {
            expect(e.message).to.contain('AI generation failed: Rate limit exceeded');
        }
    });

    it('should handle empty response from API', async () => {
        configStub.getApiKey.returns('sk-test-key');
        openaiStub.createChatCompletion.resolves({
            data: {
                choices: []
            }
        });

        try {
            await aiService.generateCommitMessage('diff');
            expect.fail('Should fail'); // Should have thrown "AI generation failed: No message generated"
        } catch (e: any) {
            // Wait, implementation throws "No message generated" or wrapped error?
            // "AI generation failed: undefined" if error.message is undefined
            // If I throw "No message generated" directly in try block, it goes to catch block.
            // In catch block: "AI generation failed: No message generated."
            expect(e.message).to.contain('AI generation failed');
        }
    });
});
