import * as vscode from 'vscode';
import { Storage, TimeLog } from './storage';

export class Tracker {
    private storage: Storage;
    private startTime: number | null = null;
    private currentFile: vscode.TextDocument | null = null;
    private currentWorkspace: string | null = null;
    private currentProject: string | null = null;
    private disposables: vscode.Disposable[] = [];

    constructor(storage: Storage) {
        this.storage = storage;
        this.init();
    }

    private init() {
        // Track active editor changes
        this.disposables.push(
            vscode.window.onDidChangeActiveTextEditor(editor => this.onActiveEditorChanged(editor))
        );

        // Track window focus changes
        this.disposables.push(
            vscode.window.onDidChangeWindowState(state => this.onWindowStateChanged(state))
        );

        // Initial check
        if (vscode.window.activeTextEditor) {
            this.onActiveEditorChanged(vscode.window.activeTextEditor);
        }
    }

    private onActiveEditorChanged(editor: vscode.TextEditor | undefined) {
        this.stopTracking();

        if (editor && editor.document.uri.scheme === 'file') {
            this.startTracking(editor.document);
        }
    }

    private onWindowStateChanged(state: vscode.WindowState) {
        if (state.focused) {
            if (vscode.window.activeTextEditor) {
                this.onActiveEditorChanged(vscode.window.activeTextEditor);
            }
        } else {
            this.stopTracking();
        }
    }

    private startTracking(document: vscode.TextDocument) {
        this.startTime = Date.now();
        this.currentFile = document;

        const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
        this.currentProject = workspaceFolder ? workspaceFolder.name : 'No Project';
        this.currentWorkspace = workspaceFolder ? workspaceFolder.uri.fsPath : 'No Workspace';

        console.log(`Started tracking: ${document.fileName} in ${this.currentProject}`);
    }

    private stopTracking() {
        if (this.startTime && this.currentFile && this.currentProject && this.currentWorkspace) {
            const now = Date.now();
            const duration = Math.round((now - this.startTime) / 1000); // in seconds

            if (duration > 0) {
                const log: TimeLog = {
                    workspace: this.currentWorkspace,
                    project: this.currentProject,
                    fileType: this.currentFile.languageId,
                    startTime: this.startTime,
                    duration: duration,
                    timestamp: now
                };

                try {
                    this.storage.addLog(log);
                    console.log(`Logged ${duration}s for ${this.currentFile.fileName}`);
                } catch (error) {
                    console.error('Failed to log time:', error);
                }
            }
        }

        this.startTime = null;
        this.currentFile = null;
        this.currentProject = null;
        this.currentWorkspace = null;
    }

    public dispose() {
        this.stopTracking();
        this.disposables.forEach(d => d.dispose());
    }
}
