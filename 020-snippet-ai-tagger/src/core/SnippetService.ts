import * as fs from 'fs/promises';
import * as path from 'path';
import { Snippet, SnippetStore, ISnippetService } from './types';

// Simple UUID generator if 'uuid' package is not installed or to keep it light
function generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export class SnippetService implements ISnippetService {
    private snippets: Snippet[] = [];
    private storePath: string;

    constructor(storePath: string) {
        this.storePath = storePath;
    }

    async load(): Promise<void> {
        try {
            await fs.mkdir(path.dirname(this.storePath), { recursive: true });
            const data = await fs.readFile(this.storePath, 'utf-8');
            const store: SnippetStore = JSON.parse(data);
            this.snippets = store.snippets || [];
        } catch (error: any) {
            if (error.code === 'ENOENT') {
                this.snippets = [];
                await this.save();
            } else {
                throw new Error(`Failed to load snippets: ${error.message}`);
            }
        }
    }

    async save(): Promise<void> {
        try {
            const store: SnippetStore = { snippets: this.snippets };
            await fs.writeFile(this.storePath, JSON.stringify(store, null, 2), 'utf-8');
        } catch (error: any) {
             throw new Error(`Failed to save snippets: ${error.message}`);
        }
    }

    async addSnippet(title: string, content: string, language: string, description?: string): Promise<Snippet> {
        const newSnippet: Snippet = {
            id: generateId(),
            title,
            content,
            language,
            description,
            tags: [],
            usageCount: 0,
            lastUsed: Date.now()
        };
        this.snippets.push(newSnippet);
        await this.save();
        return newSnippet;
    }

    async updateSnippet(id: string, updates: Partial<Snippet>): Promise<Snippet> {
        const index = this.snippets.findIndex(s => s.id === id);
        if (index === -1) {
            throw new Error(`Snippet with ID ${id} not found`);
        }
        this.snippets[index] = { ...this.snippets[index], ...updates };
        await this.save();
        return this.snippets[index];
    }

    async deleteSnippet(id: string): Promise<void> {
        const initialLength = this.snippets.length;
        this.snippets = this.snippets.filter(s => s.id !== id);
        if (this.snippets.length === initialLength) {
             throw new Error(`Snippet with ID ${id} not found`);
        }
        await this.save();
    }

    async getSnippet(id: string): Promise<Snippet | undefined> {
        return this.snippets.find(s => s.id === id);
    }

    async getAllSnippets(): Promise<Snippet[]> {
        return [...this.snippets];
    }

    async incrementUsage(id: string): Promise<void> {
        const index = this.snippets.findIndex(s => s.id === id);
        if (index !== -1) {
            this.snippets[index].usageCount++;
            this.snippets[index].lastUsed = Date.now();
            await this.save();
        }
    }
}
