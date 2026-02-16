import React, { useState } from 'react';

const ExportTools = ({ text }) => {
  const [copyStatus, setCopyStatus] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('コピーしました！');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
      setCopyStatus('コピー失敗');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ocr-result-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="export-tools" style={{ marginTop: '10px', display: 'flex', gap: '10px', alignItems: 'center' }}>
      <button
        onClick={handleCopy}
        disabled={!text}
        style={{
          padding: '8px 16px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: text ? 'pointer' : 'not-allowed',
          opacity: text ? 1 : 0.6
        }}
      >
        クリップボードにコピー
      </button>

      <button
        onClick={handleDownload}
        disabled={!text}
        style={{
          padding: '8px 16px',
          backgroundColor: '#008CBA',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: text ? 'pointer' : 'not-allowed',
          opacity: text ? 1 : 0.6
        }}
      >
        .txtとして保存
      </button>

      {copyStatus && (
        <span style={{ color: '#4CAF50', fontSize: '0.9em', marginLeft: '5px' }}>
          {copyStatus}
        </span>
      )}
    </div>
  );
};

export default ExportTools;
