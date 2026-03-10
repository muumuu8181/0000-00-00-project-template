import React, { useState } from 'react';
import { ITagNode } from '../core/TagTree';

interface TagNodeProps {
  node: ITagNode;
  onDragStart: (e: React.DragEvent, node: ITagNode) => void;
  onDragOver: (e: React.DragEvent, node: ITagNode) => void;
  onDrop: (e: React.DragEvent, targetNode: ITagNode) => void;
  onRename: (path: string, newName: string) => void;
}

export const TagNode: React.FC<TagNodeProps> = ({ node, onDragStart, onDragOver, onDrop, onRename }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(node.name);
  const [isExpanded, setIsExpanded] = useState(true);

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    onDragStart(e, node);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDragOver(e, node);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDrop(e, node);
  };

  const handleRenameSubmit = () => {
    if (newName && newName !== node.name) {
      onRename(node.fullPath, newName);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      setNewName(node.name);
      setIsEditing(false);
    }
  };

  return (
    <div className="tag-node" style={{ marginLeft: '20px' }}>
      <div
        className="tag-content"
        draggable={!isEditing}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        style={{
          padding: '4px',
          border: '1px solid #ccc',
          marginBottom: '2px',
          cursor: isEditing ? 'text' : 'grab',
          backgroundColor: '#f9f9f9',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <span
          onClick={() => setIsExpanded(!isExpanded)}
          style={{ cursor: 'pointer', marginRight: '5px', width: '15px', display: 'inline-block' }}
        >
          {node.children.length > 0 ? (isExpanded ? '▼' : '▶') : ''}
        </span>

        {isEditing ? (
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => setIsEditing(true)}>
            {node.name} <span style={{ color: '#888', fontSize: '0.8em' }}>({node.count})</span>
          </span>
        )}
      </div>

      {isExpanded && node.children.length > 0 && (
        <div className="tag-children">
          {node.children.map((child) => (
            <TagNode
              key={child.fullPath}
              node={child}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onRename={onRename}
            />
          ))}
        </div>
      )}
    </div>
  );
};
