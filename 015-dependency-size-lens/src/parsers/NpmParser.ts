
import * as vscode from 'vscode';
import { PackageParser, Dependency } from './PackageParser';
import { parseTree, findNodeAtLocation, Node } from 'jsonc-parser';

export class NpmParser implements PackageParser {
  async parse(document: vscode.TextDocument): Promise<Dependency[]> {
    const text = document.getText();
    const tree = parseTree(text);
    if (!tree) return [];

    const dependencies: Dependency[] = [];

    const collectDependencies = (node: Node) => {
      if (node.type !== 'property' || !node.children || node.children.length < 2) return;

      const keyNode = node.children[0];
      const valueNode = node.children[1];

      if (keyNode.type === 'string' && valueNode.type === 'string') {
        const name = keyNode.value;
        const version = valueNode.value;
        const start = document.positionAt(keyNode.offset);
        const end = document.positionAt(valueNode.offset + valueNode.length);
        dependencies.push({
          name,
          version,
          range: new vscode.Range(start, end)
        });
      }
    };

    const depNode = findNodeAtLocation(tree, ['dependencies']);
    if (depNode && depNode.type === 'object' && depNode.children) {
      depNode.children.forEach(collectDependencies);
    }

    const devDepNode = findNodeAtLocation(tree, ['devDependencies']);
    if (devDepNode && devDepNode.type === 'object' && devDepNode.children) {
      devDepNode.children.forEach(collectDependencies);
    }

    return dependencies;
  }
}
