import React, { useState, useEffect } from 'react';
import { Engine } from '../core/Engine';
import { GameObject } from '../ecs/GameObject';

interface HierarchyProps {
  onSelect: (go: GameObject) => void;
}

export const Hierarchy: React.FC<HierarchyProps> = ({ onSelect }) => {
  const [objects, setObjects] = useState<GameObject[]>([]);

  useEffect(() => {
    const update = () => {
      try {
        const engine = Engine.getInstance();
        if (engine && engine.gameObjects) {
            setObjects([...engine.gameObjects]);
        }
      } catch (e) {
        // Engine not ready
      }
    };

    // Simple polling
    const interval = setInterval(update, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ color: 'white', padding: '10px' }}>
      <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #555', paddingBottom: '5px' }}>Hierarchy</h3>
      <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
        {objects.map((go, i) => (
          <li
            key={i}
            onClick={() => onSelect(go)}
            style={{
              cursor: 'pointer',
              marginBottom: '4px',
              padding: '4px 8px',
              background: '#444',
              borderRadius: '4px',
              fontSize: '14px'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#555'}
            onMouseOut={(e) => e.currentTarget.style.background = '#444'}
          >
            {go.name}
          </li>
        ))}
      </ul>
    </div>
  );
};
