
import * as vscode from 'vscode';
import assert from 'assert';
import { NpmParser } from '../../src/parsers/NpmParser';
import { PipParser } from '../../src/parsers/PipParser';
import { CargoParser } from '../../src/parsers/CargoParser';

class MockTextDocument {
  constructor(private content: string, public fileName: string = 'test.txt') {}

  getText(): string {
    return this.content;
  }

  positionAt(offset: number): vscode.Position {
    const prefix = this.content.substring(0, offset);
    const line = prefix.split('\n').length - 1;
    const char = prefix.split('\n').pop()!.length;
    return new vscode.Position(line, char);
  }

  lineAt(line: number): { range: vscode.Range } {
    return {
      range: new vscode.Range(new vscode.Position(line, 0), new vscode.Position(line, 10))
    };
  }
}

describe('Parsers', () => {
  describe('NpmParser', () => {
    it('should parse package.json dependencies', async () => {
      const content = JSON.stringify({
        dependencies: {
          "react": "^17.0.2"
        },
        devDependencies: {
          "typescript": "^4.0.0"
        }
      }, null, 2);
      const doc = new MockTextDocument(content, 'package.json');
      const parser = new NpmParser();
      const result = await parser.parse(doc as any);

      assert.strictEqual(result.length, 2);
      assert.strictEqual(result[0].name, 'react');
      assert.strictEqual(result[0].version, '^17.0.2');
      assert.strictEqual(result[1].name, 'typescript');
    });
  });

  describe('PipParser', () => {
    it('should parse requirements.txt', async () => {
      const content = `
requests==2.25.1
flask>=1.0
# Comment
numpy
      `.trim();
      const doc = new MockTextDocument(content, 'requirements.txt');
      const parser = new PipParser();
      const result = await parser.parse(doc as any);

      assert.strictEqual(result.length, 3);
      assert.strictEqual(result[0].name, 'requests');
      assert.strictEqual(result[0].version, '2.25.1');
      assert.strictEqual(result[1].name, 'flask');
      assert.strictEqual(result[1].version, '1.0');
      assert.strictEqual(result[2].name, 'numpy');
      assert.strictEqual(result[2].version, '');
    });
  });

  describe('CargoParser', () => {
    it('should parse Cargo.toml', async () => {
      const content = `
[package]
name = "demo"

[dependencies]
serde = "1.0"
tokio = { version = "1.0", features = ["full"] }

[dev-dependencies]
regex = "1.0"
      `.trim();
      const doc = new MockTextDocument(content, 'Cargo.toml');
      const parser = new CargoParser();
      const result = await parser.parse(doc as any);

      // Verify all dependencies are captured
      assert.strictEqual(result.length, 3);
      assert.strictEqual(result[0].name, 'serde');
      assert.strictEqual(result[1].name, 'tokio');
      assert.strictEqual(result[2].name, 'regex');
    });
  });
});
