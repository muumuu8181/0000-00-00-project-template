import { expect } from 'chai';
import { SearchService } from '../../src/core/SearchService';
import { Snippet } from '../../src/core/types';

describe('SearchService', () => {
    let service: SearchService;
    let snippets: Snippet[];

    beforeEach(() => {
        snippets = [
            { id: '1', title: 'Login Function', content: 'function login() {}', language: 'js', tags: ['auth', 'login'], usageCount: 0, lastUsed: 0 },
            { id: '2', title: 'Logout Function', content: 'function logout() {}', language: 'js', tags: ['auth', 'logout'], usageCount: 0, lastUsed: 0 },
            { id: '3', title: 'Calculate Tax', content: 'function tax() {}', language: 'js', tags: ['math', 'finance'], usageCount: 0, lastUsed: 0 }
        ];
        service = new SearchService(snippets);
    });

    it('should find snippets by exact title match', async () => {
        const results = await service.search('Login Function');
        expect(results).to.have.length.greaterThan(0);
        expect(results[0].title).to.equal('Login Function');
    });

    it('should find snippets by fuzzy title match', async () => {
        const results = await service.search('Logni'); // Typo
        expect(results).to.have.length.greaterThan(0);
        expect(results[0].title).to.equal('Login Function');
    });

    it('should find snippets by content match', async () => {
        const results = await service.search('logout');
        expect(results).to.have.length.greaterThan(0);
        expect(results[0].title).to.equal('Logout Function');
    });

    it('should find snippets by tag', async () => {
        const results = await service.search('finance');
        expect(results).to.have.length.greaterThan(0);
        expect(results[0].title).to.equal('Calculate Tax');
    });

    it('should perform semantic search correctly', async () => {
        // Mock embeddings
        snippets[0].embedding = [1, 0, 0];
        snippets[1].embedding = [0, 1, 0];
        snippets[2].embedding = [0, 0, 1];

        service.updateSnippets(snippets);

        // Search for something close to snippet[0]
        const queryEmbedding = [0.9, 0.1, 0];
        const results = await service.semanticSearch(queryEmbedding, 0.5);

        expect(results).to.have.length.greaterThan(0);
        expect(results[0].id).to.equal('1');
    });

    it('should handle empty search query', async () => {
        const results = await service.search('');
        expect(results).to.have.length(3);
    });
});
