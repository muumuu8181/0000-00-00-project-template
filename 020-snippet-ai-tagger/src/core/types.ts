export interface Snippet {
    id: string;
    title: string;
    content: string;
    language: string;
    tags: string[];
    description?: string;
    embedding?: number[];
    usageCount: number;
    lastUsed: number;
}

export interface SnippetStore {
    snippets: Snippet[];
}

export interface ISnippetService {
    addSnippet(title: string, content: string, language: string, description?: string): Promise<Snippet>;
    updateSnippet(id: string, updates: Partial<Snippet>): Promise<Snippet>;
    deleteSnippet(id: string): Promise<void>;
    getSnippet(id: string): Promise<Snippet | undefined>;
    getAllSnippets(): Promise<Snippet[]>;
    incrementUsage(id: string): Promise<void>;
}

export interface IAIService {
    generateTags(content: string): Promise<string[]>;
    generateEmbedding(text: string): Promise<number[]>;
}

export interface ISearchService {
    search(query: string): Promise<Snippet[]>;
}
