
import assert from 'assert';
import sinon from 'sinon';
import axios from 'axios';
import * as vscode from 'vscode';
import { DependencySizeLensProvider } from '../../src/providers/DependencySizeLensProvider';

class MockTextDocument {
  constructor(private content: string, public fileName: string) {}
  getText() { return this.content; }
  lineAt(i: number) { return { range: new vscode.Range(new vscode.Position(i, 0), new vscode.Position(i, 10)) }; }
  // Minimal positionAt for NpmParser
  positionAt(offset: number) { return new vscode.Position(0, 0); }
}

describe('DependencySizeLensProvider Integration', () => {
  let axiosGetStub: sinon.SinonStub;
  let provider: DependencySizeLensProvider;

  beforeEach(() => {
    axiosGetStub = sinon.stub(axios, 'get');
    provider = new DependencySizeLensProvider();
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should provide code lenses for package.json', async () => {
    const content = JSON.stringify({ dependencies: { "react": "17.0.2" } });
    const doc = new MockTextDocument(content, 'package.json');
    const token = new vscode.CancellationTokenSource().token;

    // stub npm service response
    axiosGetStub.resolves({ data: { size: 5000, gzip: 2000, dependencySizes: [] } });

    const lenses = await provider.provideCodeLenses(doc as any, token);
    assert.strictEqual(lenses.length, 1);

    // Resolve
    const resolvedLens = await provider.resolveCodeLens(lenses[0], token);
    assert.ok(resolvedLens.command);
    // 5000 bytes is approx 4.9 KB
    assert.match(resolvedLens.command!.title, /4.9 KB/);
  });

  it('should handle API errors gracefully', async () => {
    const content = `requests==1.0`;
    const doc = new MockTextDocument(content, 'requirements.txt');
    const token = new vscode.CancellationTokenSource().token;

    axiosGetStub.rejects(new Error('API Error'));

    const lenses = await provider.provideCodeLenses(doc as any, token);
    assert.strictEqual(lenses.length, 1);

    const resolvedLens = await provider.resolveCodeLens(lenses[0], token);
    assert.ok(resolvedLens.command);
    assert.strictEqual(resolvedLens.command!.title, '⚠️ Unknown size');
  });

  it('should warn if size exceeds threshold', async () => {
    const content = `[dependencies]\nserde = "1.0"`;
    const doc = new MockTextDocument(content, 'Cargo.toml');
    const token = new vscode.CancellationTokenSource().token;

    // Mock huge size > 500KB
    // Crate service fetch sequence:
    // 1. Get crate info (max_version)
    // 2. Or if version matched in list.

    axiosGetStub.resolves({
      data: {
        crate: { max_version: '1.0' },
        versions: [{ num: '1.0', crate_size: 600 * 1024 }]
      }
    });

    const lenses = await provider.provideCodeLenses(doc as any, token);
    const resolvedLens = await provider.resolveCodeLens(lenses[0], token);

    assert.ok(resolvedLens.command);
    assert.match(resolvedLens.command!.title, /Consider lighter alternatives/);
  });
});
