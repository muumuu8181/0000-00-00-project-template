import { vscodeMock } from './setup-mock';
import { expect } from 'chai';
import * as sinon from 'sinon';
import { Tracker } from '../src/tracker';

describe('Tracker', () => {
    let tracker: Tracker;
    let storageMock: any;
    let clock: sinon.SinonFakeTimers;

    beforeEach(() => {
        // Reset stubs
        vscodeMock.window.onDidChangeActiveTextEditor.resetHistory();
        vscodeMock.window.onDidChangeWindowState.resetHistory();
        vscodeMock.workspace.getWorkspaceFolder.resetHistory();

        // Default behavior
        vscodeMock.window.activeTextEditor = undefined;

        storageMock = {
            addLog: sinon.spy()
        };

        tracker = new Tracker(storageMock);
    });

    afterEach(() => {
        if (tracker) {
            tracker.dispose();
        }
        if (clock) {
            clock.restore();
        }
        sinon.restore();
    });

    it('should start tracking when editor becomes active', () => {
        const doc = { uri: { scheme: 'file', fsPath: '/path/to/file.ts' }, fileName: '/path/to/file.ts', languageId: 'typescript' };
        const editor = { document: doc };

        vscodeMock.workspace.getWorkspaceFolder.returns({ name: 'test-project', uri: { fsPath: '/path/to' } });

        // Trigger change
        const handler = vscodeMock.window.onDidChangeActiveTextEditor.firstCall.args[0];
        handler(editor);

        // No log yet
        expect(storageMock.addLog.called).to.be.false;
    });

    it('should stop tracking and log time when editor changes', () => {
        const doc = { uri: { scheme: 'file', fsPath: '/path/to/file.ts' }, fileName: '/path/to/file.ts', languageId: 'typescript' };
        const editor = { document: doc };

        vscodeMock.workspace.getWorkspaceFolder.returns({ name: 'test-project', uri: { fsPath: '/path/to' } });

        // Trigger change to file
        const handler = vscodeMock.window.onDidChangeActiveTextEditor.firstCall.args[0];
        handler(editor);

        // Advance time
        clock = sinon.useFakeTimers(Date.now());
        clock.tick(5000); // 5 seconds

        // Trigger change to undefined (close file)
        handler(undefined);

        expect(storageMock.addLog.calledOnce).to.be.true;
        const log = storageMock.addLog.firstCall.args[0];
        expect(log.duration).to.equal(5);
        expect(log.project).to.equal('test-project');
        expect(log.fileType).to.equal('typescript');
    });

    it('should handle window focus change', () => {
        const doc = { uri: { scheme: 'file', fsPath: '/path/to/file.ts' }, fileName: '/path/to/file.ts', languageId: 'typescript' };
        const editor = { document: doc };

        vscodeMock.workspace.getWorkspaceFolder.returns({ name: 'test-project', uri: { fsPath: '/path/to' } });

        // Set active editor
        vscodeMock.window.activeTextEditor = editor;

        // Trigger window state change (focused)
        const windowHandler = vscodeMock.window.onDidChangeWindowState.firstCall.args[0];
        windowHandler({ focused: true });

        // Advance time
        clock = sinon.useFakeTimers(Date.now());
        clock.tick(10000); // 10 seconds

        // Unfocus
        windowHandler({ focused: false });

        expect(storageMock.addLog.calledOnce).to.be.true;
        const log = storageMock.addLog.firstCall.args[0];
        expect(log.duration).to.equal(10);
    });
});
