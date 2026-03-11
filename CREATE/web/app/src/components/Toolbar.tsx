import React from 'react';

export type Tool = 'pencil' | 'rect' | 'circle' | 'triangle' | 'text' | 'selection';

interface ToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  onExport: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ currentTool, onToolChange, onExport }) => {
  const tools: { id: Tool; label: string }[] = [
    { id: 'selection', label: '👆 Select' },
    { id: 'pencil', label: '✏️ Draw' },
    { id: 'rect', label: '🟦 Rectangle' },
    { id: 'circle', label: '🟣 Circle' },
    { id: 'triangle', label: '🔺 Triangle' },
    { id: 'text', label: '📝 Text' },
  ];

  return (
    <div className="toolbar" style={{ display: 'flex', gap: '8px', padding: '10px', background: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
      {tools.map((tool) => (
        <button
          key={tool.id}
          className={`tool-btn ${currentTool === tool.id ? 'active' : ''}`}
          onClick={() => onToolChange(tool.id)}
          style={{
            padding: '8px 12px',
            border: currentTool === tool.id ? '2px solid #007bff' : '1px solid #ccc',
            borderRadius: '4px',
            background: currentTool === tool.id ? '#e7f1ff' : 'white',
            cursor: 'pointer',
            fontWeight: currentTool === tool.id ? 'bold' : 'normal',
          }}
        >
          {tool.label}
        </button>
      ))}
      <div style={{ flex: 1 }}></div>
      <button
        onClick={onExport}
        style={{
          padding: '8px 12px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          background: '#28a745',
          color: 'white',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        📤 Export
      </button>
    </div>
  );
};

export default Toolbar;
