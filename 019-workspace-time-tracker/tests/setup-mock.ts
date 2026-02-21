import mock from 'mock-require';
import * as sinon from 'sinon';

export const vscodeMock = {
    window: {
        activeTextEditor: undefined as any,
        onDidChangeActiveTextEditor: sinon.stub().returns({ dispose: () => {} }),
        onDidChangeWindowState: sinon.stub().returns({ dispose: () => {} }),
        createWebviewPanel: sinon.stub(),
        ViewColumn: { One: 1 }
    },
    workspace: {
        getWorkspaceFolder: sinon.stub(),
    },
    Uri: {
        file: (f: string) => ({ fsPath: f, scheme: 'file' }),
        parse: (f: string) => ({ fsPath: f, scheme: 'file' }),
        joinPath: () => ({ fsPath: 'path' })
    },
    commands: {
        registerCommand: sinon.stub()
    },
    Disposable: {
        from: () => ({ dispose: () => {} })
    }
};

mock('vscode', vscodeMock);
