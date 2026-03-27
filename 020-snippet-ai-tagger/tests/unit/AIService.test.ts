import { expect } from 'chai';
import * as sinon from 'sinon';
import OpenAI from 'openai';
import { AIService } from '../../src/core/AIService';

describe('AIService', () => {
    let service: AIService;
    let openaiMock: any;

    beforeEach(() => {
        openaiMock = {
            chat: {
                completions: {
                    create: sinon.stub()
                }
            },
            embeddings: {
                create: sinon.stub()
            }
        };
        service = new AIService('dummy-key', openaiMock as unknown as OpenAI);
    });

    it('should generate tags from AI response', async () => {
        const mockResponse = {
            choices: [
                {
                    message: {
                        content: 'tag1, tag2, tag3'
                    }
                }
            ]
        };
        openaiMock.chat.completions.create.resolves(mockResponse);

        const tags = await service.generateTags('some code');
        expect(tags).to.deep.equal(['tag1', 'tag2', 'tag3']);
        expect(openaiMock.chat.completions.create.calledOnce).to.be.true;
    });

    it('should handle API errors gracefully', async () => {
        openaiMock.chat.completions.create.rejects(new Error('API Error'));

        try {
            await service.generateTags('code');
            expect.fail('Should have thrown an error');
        } catch (err: any) {
            expect(err.message).to.include('AI Service Error');
        }
    });

    it('should generate embeddings', async () => {
        const mockEmbedding = [0.1, 0.2, 0.3];
        const mockResponse = {
            data: [
                {
                    embedding: mockEmbedding
                }
            ]
        };
        openaiMock.embeddings.create.resolves(mockResponse);

        const embedding = await service.generateEmbedding('text');
        expect(embedding).to.deep.equal(mockEmbedding);
    });
});
