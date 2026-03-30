import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
  vscode.window.showInformationMessage('Start all tests.');

  test('Extension should be present', () => {
    assert.ok(vscode.extensions.getExtension('muumuu8181.coverage-status-bar'));
  });

  test('Extension activation', async () => {
    const ext = vscode.extensions.getExtension('muumuu8181.coverage-status-bar');
    if (!ext) {
        assert.fail('Extension not found');
    }
    await ext.activate();
    assert.ok(ext.isActive);
  });

  test('Command should be registered', async () => {
    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes('coverage-status-bar.openReport'));
  });
});
