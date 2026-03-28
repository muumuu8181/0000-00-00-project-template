import React, { useEffect, useState } from 'react';
import { GameObject } from '../ecs/GameObject';
import { RigidBody } from '../components/RigidBody';

interface InspectorProps {
  selectedObject: GameObject | null;
}

export const Inspector: React.FC<InspectorProps> = ({ selectedObject }) => {
  const [_, setForceUpdate] = useState(0);

  useEffect(() => {
    if (!selectedObject) return;

    // Poll to update UI with physics simulation
    const interval = setInterval(() => setForceUpdate(n => n + 1), 100);
    return () => clearInterval(interval);
  }, [selectedObject]);

  if (!selectedObject) {
    return (
        <div style={{ color: 'white', padding: '10px' }}>
            <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #555', paddingBottom: '5px' }}>Inspector</h3>
            <p style={{ color: '#888', fontStyle: 'italic' }}>Select an object</p>
        </div>
    );
  }

  const handlePosChange = (axis: 'x' | 'y' | 'z', val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      if (axis === 'x') selectedObject.transform.position.x = num;
      if (axis === 'y') selectedObject.transform.position.y = num;
      if (axis === 'z') selectedObject.transform.position.z = num;

      const rb = selectedObject.getComponent(RigidBody);
      if (rb) {
        rb.body.position.set(
            selectedObject.transform.position.x,
            selectedObject.transform.position.y,
            selectedObject.transform.position.z
        );
        // Reset velocity to prevent physics from fighting back immediately
        rb.body.velocity.set(0, 0, 0);
        rb.body.angularVelocity.set(0, 0, 0);
      }
    }
  };

  return (
    <div style={{ color: 'white', padding: '10px' }}>
      <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #555', paddingBottom: '5px' }}>Inspector</h3>
      <div>
        <h4 style={{ margin: '10px 0' }}>{selectedObject.name}</h4>

        <div style={{ marginBottom: '15px' }}>
          <h5 style={{ margin: '5px 0' }}>Transform (Position)</h5>
          <div style={{ display: 'flex', gap: '5px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '10px', color: '#aaa' }}>X</span>
                <input type="number" step="0.1" value={selectedObject.transform.position.x.toFixed(2)} onChange={e => handlePosChange('x', e.target.value)} style={{ width: '50px', background: '#222', color: 'white', border: '1px solid #444' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '10px', color: '#aaa' }}>Y</span>
                <input type="number" step="0.1" value={selectedObject.transform.position.y.toFixed(2)} onChange={e => handlePosChange('y', e.target.value)} style={{ width: '50px', background: '#222', color: 'white', border: '1px solid #444' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '10px', color: '#aaa' }}>Z</span>
                <input type="number" step="0.1" value={selectedObject.transform.position.z.toFixed(2)} onChange={e => handlePosChange('z', e.target.value)} style={{ width: '50px', background: '#222', color: 'white', border: '1px solid #444' }} />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '15px' }}>
            <h5 style={{ margin: '5px 0' }}>Components</h5>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
                {selectedObject.components.map((c, i) => (
                    <li key={i} style={{ fontSize: '12px', color: '#ccc' }}>{c.constructor.name}</li>
                ))}
            </ul>
        </div>
      </div>
    </div>
  );
};
