import { expect } from 'chai';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { SnippetService } from '../../src/core/SnippetService';
import { Snippet } from '../../src/core/types';

describe('SnippetService', () => {
    let service: SnippetService;
    let tempFile: string;
    let tempDir: string;

    beforeEach(async () => {
        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'snippet-test-'));
        tempFile = path.join(tempDir, 'snippets.json');
        service = new SnippetService(tempFile);
    });

    afterEach(async () => {
        await fs.rm(tempDir, { recursive: true, force: true });
    });

    it('should initialize with empty snippets', async () => {
        await service.load();
        const snippets = await service.getAllSnippets();
        expect(snippets).to.be.an('array').that.is.empty;
    });

    it('should add a snippet', async () => {
        await service.load();
        const snippet = await service.addSnippet('Test Snippet', 'console.log("Hello")', 'javascript');

        expect(snippet).to.have.property('id');
        expect(snippet.title).to.equal('Test Snippet');

        const all = await service.getAllSnippets();
        expect(all).to.have.lengthOf(1);
        expect(all[0].id).to.equal(snippet.id);
    });

    it('should persist snippets to file', async () => {
        await service.load();
        await service.addSnippet('Persist Test', 'code', 'text');

        // Create a new service instance pointing to the same file
        const newService = new SnippetService(tempFile);
        await newService.load();

        const all = await newService.getAllSnippets();
        expect(all).to.have.lengthOf(1);
        expect(all[0].title).to.equal('Persist Test');
    });

    it('should update a snippet', async () => {
        await service.load();
        const snippet = await service.addSnippet('Original', 'original content', 'text');

        const updated = await service.updateSnippet(snippet.id, { title: 'Updated' });
        expect(updated.title).to.equal('Updated');

        const retrieved = await service.getSnippet(snippet.id);
        expect(retrieved?.title).to.equal('Updated');
    });

    it('should delete a snippet', async () => {
        await service.load();
        const snippet = await service.addSnippet('To Delete', 'content', 'text');

        await service.deleteSnippet(snippet.id);
        const retrieved = await service.getSnippet(snippet.id);
        expect(retrieved).to.be.undefined;
    });

    it('should increment usage', async () => {
        await service.load();
        const snippet = await service.addSnippet('Usage Test', 'content', 'text');
        expect(snippet.usageCount).to.equal(0);

        await service.incrementUsage(snippet.id);
        const retrieved = await service.getSnippet(snippet.id);
        expect(retrieved?.usageCount).to.equal(1);
    });
});
