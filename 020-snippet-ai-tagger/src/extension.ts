import * as vscode from 'vscode';
import * as path from 'path';
import * as os from 'os';
import { SnippetService } from './core/SnippetService';
import { AIService } from './core/AIService';
import { SearchService } from './core/SearchService';
import { Snippet } from './core/types';

let snippetService: SnippetService;
let aiService: AIService;
let searchService: SearchService;

export async function activate(context: vscode.ExtensionContext) {
    console.log('Snippet AI Tagger is now active!');

    // Initialize Services
    const storagePath = context.globalStorageUri.fsPath;
    const snippetFile = path.join(storagePath, 'snippets.json');

    // Ensure storage directory exists
    try {
        await vscode.workspace.fs.createDirectory(context.globalStorageUri);
    } catch (e) {
        // Ignore if exists
    }

    snippetService = new SnippetService(snippetFile);
    await snippetService.load();

    const apiKey = process.env.OPENAI_API_KEY || vscode.workspace.getConfiguration('snippetAiTagger').get('openaiApiKey') || '';
    aiService = new AIService(apiKey);

    const initialSnippets = await snippetService.getAllSnippets();
    searchService = new SearchService(initialSnippets);

    // Register Completion Provider
    const provider = vscode.languages.registerCompletionItemProvider(
        { scheme: 'file', language: '*' },
        {
            provideCompletionItems(document: vscode.TextDocument, position: vscode.Position) {
                // Return all snippets as completion items
                // Ideally this would be context-aware, but for now we list them
                // Trigger character logic could be added here
                return snippetService.getAllSnippets().then(snippets => {
                    return snippets.map(s => {
                        const item = new vscode.CompletionItem(s.title, vscode.CompletionItemKind.Snippet);
                        item.insertText = new vscode.SnippetString(s.content);
                        item.detail = s.description || s.tags.join(', ');
                        item.documentation = new vscode.MarkdownString(s.content);
                        // Track usage when accepted? VS Code doesn't have an easy "onDidAccept" for providers directly
                        // without command, but we can use command property.
                        item.command = { command: 'snippet-ai-tagger.trackUsage', title: '', arguments: [s.id] };
                        return item;
                    });
                });
            }
        }
    );
    context.subscriptions.push(provider);

    // Register Commands
    context.subscriptions.push(
        vscode.commands.registerCommand('snippet-ai-tagger.addSnippet', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active editor!');
                return;
            }

            const selection = editor.selection;
            const text = editor.document.getText(selection);

            if (!text) {
                vscode.window.showErrorMessage('No text selected!');
                return;
            }

            const title = await vscode.window.showInputBox({ prompt: 'Snippet Title' });
            if (!title) { return; }

            const description = await vscode.window.showInputBox({ prompt: 'Description (optional)' });

            try {
                // Generate tags
                vscode.window.setStatusBarMessage('Generating AI tags...', 3000);
                const tags = await aiService.generateTags(text);

                // Generate embedding (optional, for semantic search)
                let embedding: number[] | undefined;
                try {
                     embedding = await aiService.generateEmbedding(text);
                } catch (e) {
                    console.warn('Embedding generation failed', e);
                }

                const snippet = await snippetService.addSnippet(title, text, editor.document.languageId, description);
                await snippetService.updateSnippet(snippet.id, { tags, embedding });

                // Update search index
                const allSnippets = await snippetService.getAllSnippets();
                searchService.updateSnippets(allSnippets);

                vscode.window.showInformationMessage(`Snippet "${title}" added with tags: ${tags.join(', ')}`);
            } catch (err: any) {
                vscode.window.showErrorMessage(`Failed to add snippet: ${err.message}`);
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('snippet-ai-tagger.searchSnippets', async () => {
            const query = await vscode.window.showInputBox({ prompt: 'Search Snippets (Fuzzy or Semantic)' });
            if (!query) { return; }

            let results: Snippet[] = [];

            // Heuristic: if user asks for semantic search or normal
            // For now, let's do both or just fuzzy.
            // Let's try to get embedding for query if API key is present
            // But for responsiveness, maybe just fuzzy first.

            results = await searchService.search(query);

            if (results.length === 0) {
                 vscode.window.showInformationMessage('No snippets found.');
                 return;
            }

            const items = results.map(s => ({
                label: s.title,
                description: s.tags.join(', '),
                detail: s.content,
                snippetId: s.id
            }));

            const selected = await vscode.window.showQuickPick(items, { placeHolder: 'Select a snippet to insert' });

            if (selected) {
                const editor = vscode.window.activeTextEditor;
                if (editor) {
                    editor.insertSnippet(new vscode.SnippetString(selected.detail));
                    await snippetService.incrementUsage(selected.snippetId);
                }
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('snippet-ai-tagger.trackUsage', async (id: string) => {
            await snippetService.incrementUsage(id);
        })
    );
}

export function deactivate() {}
