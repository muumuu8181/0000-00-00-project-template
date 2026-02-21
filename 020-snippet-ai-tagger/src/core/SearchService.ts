import Fuse from 'fuse.js';
import { Snippet, ISearchService } from './types';

// Cosine similarity utility
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) { return 0; }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) { return 0; }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export class SearchService implements ISearchService {
    private snippets: Snippet[];
    private fuse: Fuse<Snippet>;

    constructor(snippets: Snippet[]) {
        this.snippets = snippets;
        const options = {
            keys: ['title', 'content', 'tags', 'language'],
            threshold: 0.4, // Adjust for fuzziness
            includeScore: true
        };
        this.fuse = new Fuse(this.snippets, options);
    }

    async search(query: string): Promise<Snippet[]> {
        if (!query) { return this.snippets; }

        const results = this.fuse.search(query);
        return results.map(result => result.item);
    }

    async semanticSearch(queryEmbedding: number[], threshold: number = 0.7): Promise<Snippet[]> {
        const results = this.snippets
            .filter(s => s.embedding && s.embedding.length > 0)
            .map(s => ({
                snippet: s,
                similarity: cosineSimilarity(queryEmbedding, s.embedding!)
            }))
            .filter(result => result.similarity >= threshold)
            .sort((a, b) => b.similarity - a.similarity);

        return results.map(r => r.snippet);
    }

    updateSnippets(snippets: Snippet[]) {
        this.snippets = snippets;
        this.fuse.setCollection(this.snippets);
    }
}
