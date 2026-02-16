
import React, { useState, useEffect } from 'react';
import { generateRandomPassword, PasswordOptions } from '../utils/crypto';

interface PasswordGeneratorProps {
  onSelect?: (password: string) => void;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({ onSelect }) => {
  const [password, setPassword] = useState('');
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  const generate = () => {
    setPassword(generateRandomPassword(options));
  };

  useEffect(() => {
    generate();
  }, [options]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    alert('パスワードをコピーしました');
  };

  return (
    <div className="card">
      <h3>パスワード生成</h3>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <input
          type="text"
          value={password}
          readOnly
          style={{ flexGrow: 1, fontFamily: 'monospace', fontSize: '1.2em' }}
        />
        <button onClick={generate}>再生成</button>
        <button onClick={copyToClipboard}>コピー</button>
        {onSelect && <button onClick={() => onSelect(password)}>使用</button>}
      </div>

      <div className="options">
        <div className="form-group">
          <label>長さ: {options.length}</label>
          <input
            type="range"
            min="8"
            max="64"
            value={options.length}
            onChange={(e) => setOptions({...options, length: parseInt(e.target.value)})}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <label>
            <input
              type="checkbox"
              checked={options.uppercase}
              onChange={(e) => setOptions({...options, uppercase: e.target.checked})}
            /> A-Z
          </label>
          <label>
            <input
              type="checkbox"
              checked={options.lowercase}
              onChange={(e) => setOptions({...options, lowercase: e.target.checked})}
            /> a-z
          </label>
          <label>
            <input
              type="checkbox"
              checked={options.numbers}
              onChange={(e) => setOptions({...options, numbers: e.target.checked})}
            /> 0-9
          </label>
          <label>
            <input
              type="checkbox"
              checked={options.symbols}
              onChange={(e) => setOptions({...options, symbols: e.target.checked})}
            /> !@#
          </label>
        </div>
      </div>
    </div>
  );
};
