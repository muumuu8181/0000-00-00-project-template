import * as vscode from 'vscode';
import { WorkspaceScanner } from '../core/scanner';
import { ScanResult, CommentItem } from '../core/types';

export class TodoTreeProvider implements vscode.TreeDataProvider<TodoItem | CommentTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<TodoItem | CommentTreeItem | undefined | null | void> = new vscode.EventEmitter<TodoItem | CommentTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<TodoItem | CommentTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private scanner: WorkspaceScanner;
    private data: ScanResult[] = [];

    constructor() {
        this.scanner = new WorkspaceScanner();
    }

    refresh(): void {
        this.scanWorkspace();
    }

    async scanWorkspace() {
        this.data = await this.scanner.scan();
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TodoItem | CommentTreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: TodoItem | CommentTreeItem): Thenable<(TodoItem | CommentTreeItem)[]> {
        if (!element) {
            // Root: Files
            return Promise.resolve(this.data.map(result => new TodoItem(result)));
        } else if (element instanceof TodoItem) {
            // Children: Comments
            return Promise.resolve(element.scanResult.comments.map(c => new CommentTreeItem(c, element.scanResult.uri)));
        }
        return Promise.resolve([]);
    }

    getData(): ScanResult[] {
        return this.data;
    }
}

class TodoItem extends vscode.TreeItem {
    constructor(public readonly scanResult: ScanResult) {
        super(scanResult.relativePath, vscode.TreeItemCollapsibleState.Collapsed);
        this.tooltip = `${this.scanResult.relativePath}`;
        this.description = `(${this.scanResult.comments.length})`;
        this.resourceUri = scanResult.uri;
    }
}

class CommentTreeItem extends vscode.TreeItem {
    constructor(public readonly comment: CommentItem, public readonly fileUri: vscode.Uri) {
        super(`${comment.type}: ${comment.text}`, vscode.TreeItemCollapsibleState.None);

        // Command to open file on click
        this.command = {
            command: 'vscode.open',
            title: 'Open File',
            arguments: [
                fileUri,
                {
                    selection: new vscode.Range(comment.line, comment.col, comment.line, comment.col + comment.text.length)
                }
            ]
        };

        // Icon based on type
        if (comment.type === 'TODO') {
            this.iconPath = new vscode.ThemeIcon('checklist');
        } else if (comment.type === 'FIXME') {
            this.iconPath = new vscode.ThemeIcon('bug');
        } else {
            this.iconPath = new vscode.ThemeIcon('tools');
        }
    }
}
