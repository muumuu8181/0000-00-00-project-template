import * as vscode from 'vscode';
import { ScanResult } from './types';
import { TextParser } from './parser';

export class WorkspaceScanner {
    private parser: TextParser;

    constructor() {
        this.parser = new TextParser();
    }

    public async scan(includePattern = '**/*', excludePattern = '**/node_modules/**'): Promise<ScanResult[]> {
        let files: vscode.Uri[];
        try {
            files = await vscode.workspace.findFiles(includePattern, excludePattern);
        } catch (error) {
            console.error('Error finding files:', error);
            return [];
        }

        const results: ScanResult[] = [];
        const decoder = new TextDecoder('utf-8');

        for (const file of files) {
            try {
                const content = await vscode.workspace.fs.readFile(file);
                const text = decoder.decode(content);
                const comments = this.parser.parse(text);

                if (comments.length > 0) {
                    results.push({
                        uri: file,
                        relativePath: vscode.workspace.asRelativePath(file),
                        comments
                    });
                }
            } catch (error) {
                console.warn(`Failed to scan file: ${file.fsPath}`, error);
            }
        }
        return results;
    }
}
