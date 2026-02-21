export interface ITagNode {
  name: string;
  fullPath: string;
  children: ITagNode[];
  parent: ITagNode | null;
  count: number;
}

export class TagTree {
  root: ITagNode;

  constructor(tags: string[] = []) {
    this.root = { name: 'root', fullPath: '', children: [], parent: null, count: 0 };
    this.build(tags);
  }

  private build(tags: string[]) {
    this.root.children = [];
    for (const tag of tags) {
      this.addTag(tag);
    }
    this.sortChildren(this.root);
  }

  private sortChildren(node: ITagNode) {
    node.children.sort((a, b) => a.name.localeCompare(b.name));
    for (const child of node.children) {
      this.sortChildren(child);
    }
  }

  addTag(tag: string) {
    const cleanTag = tag.startsWith('#') ? tag.slice(1) : tag;
    if (!cleanTag) return; // Handle empty tag string
    const parts = cleanTag.split('/');

    let currentNode = this.root;
    let currentPath = '';

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : `#${part}`;

      let child = currentNode.children.find(c => c.name === part);
      if (!child) {
        child = {
          name: part,
          fullPath: currentPath,
          children: [],
          parent: currentNode,
          count: 0
        };
        currentNode.children.push(child);
      }
      currentNode = child;
    }
    currentNode.count++;
  }

  getNode(path: string): ITagNode | null {
    if (!path.startsWith('#')) return null;
    const cleanPath = path.slice(1);
    const parts = cleanPath.split('/');

    let currentNode = this.root;
    for (const part of parts) {
      const child = currentNode.children.find(c => c.name === part);
      if (!child) return null;
      currentNode = child;
    }
    return currentNode;
  }

  isValidMove(sourcePath: string, targetPath: string): boolean {
    if (sourcePath === targetPath) return false;
    // Cannot move parent into its own child (e.g. #a -> #a/b)
    // targetPath startsWith sourcePath + '/' implies target is inside source
    if (targetPath.startsWith(sourcePath + '/')) return false;
    return true;
  }

  // Returns a map of oldPath -> newPath
  getRenameMap(oldPath: string, newName: string): Map<string, string> {
    const changes = new Map<string, string>();
    const node = this.getNode(oldPath);
    if (!node || !node.parent) return changes;

    const parentPath = node.parent.fullPath;
    const newPath = parentPath === '' ? `#${newName}` : `${parentPath}/${newName}`;

    this.collectChanges(node, oldPath, newPath, changes);
    return changes;
  }

  // Returns a map of oldPath -> newPath
  getMoveMap(sourcePath: string, targetPath: string): Map<string, string> {
    const changes = new Map<string, string>();
    const node = this.getNode(sourcePath);
    // targetPath can be empty string if moving to root
    const targetNode = targetPath === '' ? this.root : this.getNode(targetPath);

    if (!node) return changes;
    if (targetPath !== '' && !targetNode) return changes;

    if (!this.isValidMove(sourcePath, targetPath)) return changes;

    const newPath = targetPath === '' ? `#${node.name}` : `${targetPath}/${node.name}`;

    this.collectChanges(node, sourcePath, newPath, changes);
    return changes;
  }

  private collectChanges(node: ITagNode, oldPrefix: string, newPrefix: string, changes: Map<string, string>) {
    // Correctly replace the prefix
    const suffix = node.fullPath.slice(oldPrefix.length);
    const newPath = newPrefix + suffix;
    changes.set(node.fullPath, newPath);

    for (const child of node.children) {
      this.collectChanges(child, oldPrefix, newPrefix, changes);
    }
  }
}
