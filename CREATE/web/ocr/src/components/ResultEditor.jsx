import React from 'react';

const ResultEditor = ({ text, onChange }) => {
  return (
    <div className="result-editor" style={{ marginTop: '20px' }}>
      <label
        htmlFor="ocr-result"
        style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}
      >
        抽出されたテキスト (編集可能):
      </label>
      <textarea
        id="ocr-result"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ここに抽出結果が表示されます..."
        style={{
          width: '100%',
          minHeight: '300px',
          padding: '10px',
          border: '1px solid #ddd',
          borderRadius: '5px',
          fontFamily: 'monospace',
          fontSize: '14px',
          lineHeight: '1.5',
          resize: 'vertical'
        }}
      />
    </div>
  );
};

export default ResultEditor;
