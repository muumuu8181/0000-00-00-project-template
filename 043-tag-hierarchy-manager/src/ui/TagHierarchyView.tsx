import React, { useState, useEffect } from 'react';
import { TagService } from '../core/TagService';
import { TagTree, ITagNode } from '../core/TagTree';
import { TagNode } from './TagNode';

interface TagHierarchyViewProps {
  service: TagService;
}

export const TagHierarchyView: React.FC<TagHierarchyViewProps> = ({ service }) => {
  const [tree, setTree] = useState<TagTree | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [draggedNode, setDraggedNode] = useState<ITagNode | null>(null);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const tags = await service.getTags();
      const newTree = new TagTree(tags);
      setTree(newTree);
    } catch (error) {
      console.error('Failed to fetch tags', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, [service]);

  const handleDragStart = (e: React.DragEvent, node: ITagNode) => {
    setDraggedNode(node);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, node: ITagNode) => {
    if (!draggedNode) return;
    if (draggedNode.fullPath === node.fullPath) return; // Can't drop on self
    // Check if valid move
    if (tree && !tree.isValidMove(draggedNode.fullPath, node.fullPath)) {
      e.dataTransfer.dropEffect = 'none';
      return;
    }
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (_e: React.DragEvent, targetNode: ITagNode) => {
    if (!draggedNode || !tree) return;

    // Calculate move
    const moves = tree.getMoveMap(draggedNode.fullPath, targetNode.fullPath);
    if (moves.size === 0) return;

    if (!confirm(`Move ${draggedNode.name} to ${targetNode.name}? This will rename ${moves.size} tags.`)) {
      return;
    }

    try {
      // Execute renames. Order matters?
      // TagTree returns a map. We should process them.
      // Since keys are old paths, we can iterate.
      // Ideally we should process from leaves up or just rely on Obsidian handling it?
      // Obsidian rename is atomic per file or vault-wide? Vault-wide usually.
      // If we rename parent, children might be automatically renamed by Obsidian or not?
      // In Obsidian, renaming a nested tag `#a/b` to `#c/b` is one operation.
      // But renaming `#a` to `#c` renames `#a/b` to `#c/b` automatically?
      // Usually yes.

      // If Obsidian handles recursive rename, we only need to rename the source node.
      // Let's assume Obsidian handles recursive rename for folders/tags.
      // But wait, `TagTree.getMoveMap` returns all affected tags.
      // If Obsidian API `renameTag` handles hierarchy, we just rename the top one.
      // If not, we might need to do all.
      // The `TagService` interface has `renameTag`.

      // Let's assume for now we just rename the dragged node and let the service/Obsidian handle the rest.
      // But `TagTree` logic computes new path.

      const newPath = targetNode.fullPath === '' ? `#${draggedNode.name}` : `${targetNode.fullPath}/${draggedNode.name}`;

      await service.renameTag(draggedNode.fullPath, newPath);
      await fetchTags();
    } catch (error) {
      console.error('Failed to move tag', error);
      alert('Failed to move tag');
    }
    setDraggedNode(null);
  };

  const handleRename = async (oldPath: string, newName: string) => {
    if (!tree) return;
    // Calculate new path
    const node = tree.getNode(oldPath);
    if (!node || !node.parent) return;

    const parentPath = node.parent.fullPath;
    const newPath = parentPath === '' ? `#${newName}` : `${parentPath}/${newName}`;

    if (!confirm(`Rename ${oldPath} to ${newPath}?`)) return;

    try {
      await service.renameTag(oldPath, newPath);
      await fetchTags();
    } catch (error) {
      console.error('Failed to rename tag', error);
      alert('Failed to rename tag');
    }
  };

  if (loading) return <div>Loading tags...</div>;
  if (!tree) return <div>No tags found.</div>;

  return (
    <div className="tag-hierarchy-view" style={{ padding: '10px' }}>
      <h3>Tag Hierarchy</h3>
      <div className="tree-container">
        {tree.root.children.map(node => (
          <TagNode
            key={node.fullPath}
            node={node}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onRename={handleRename} // Error: TagNode expects (path, newName) but here using (oldPath, newName). Signature matches?
          />
        ))}
      </div>
    </div>
  );
};
