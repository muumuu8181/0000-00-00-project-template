import React, { useState } from 'react';
import { Viewport } from './Viewport';
import { Hierarchy } from './Hierarchy';
import { Inspector } from './Inspector';
import { GameObject } from '../ecs/GameObject';
import { Engine } from '../core/Engine';

interface EditorProps {
  onInit?: (engine: Engine) => void;
}

export const Editor: React.FC<EditorProps> = ({ onInit }) => {
  const [selected, setSelected] = useState<GameObject | null>(null);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: '#222', color: 'white' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <Viewport onInit={onInit} />
      </div>
      <div style={{ width: '300px', background: '#333', borderLeft: '1px solid #444', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, borderBottom: '1px solid #444', overflowY: 'auto' }}>
          <Hierarchy onSelect={setSelected} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Inspector selectedObject={selected} />
        </div>
      </div>
    </div>
  );
};
