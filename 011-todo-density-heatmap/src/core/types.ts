import * as vscode from 'vscode';
import { CommentItem } from './comment';

export { CommentItem, CommentType } from './comment';

export interface ScanResult {
    uri: vscode.Uri;
    relativePath: string;
    comments: CommentItem[];
}
