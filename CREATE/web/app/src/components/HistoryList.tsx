import React, { useEffect, useState } from 'react';
import { ScanResult } from '../types';
import { getHistory, deleteScan, clearHistory } from '../utils/db';
import { getProductName } from '../utils/products';

const HistoryList: React.FC = () => {
  const [history, setHistory] = useState<ScanResult[]>([]);

  const loadHistory = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  useEffect(() => {
    loadHistory();

    // Listen for storage events (if multiple tabs) or custom events
    const handleStorageChange = () => {
        loadHistory();
    };
    window.addEventListener('storage', handleStorageChange);
    // Custom event for same-tab updates
    window.addEventListener('scan-added', handleStorageChange);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('scan-added', handleStorageChange);
    };
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this scan?')) {
      await deleteScan(id);
      loadHistory();
    }
  };

  const handleClear = async () => {
    if (window.confirm('Clear all history?')) {
      await clearHistory();
      loadHistory();
    }
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
        + "ID,Code,Format,Product Name,Timestamp\n"
        + history.map(row => {
            const date = new Date(row.timestamp).toISOString();
            const product = getProductName(row.code) || '';
            return `${row.id},"${row.code}","${row.format}","${product}","${date}"`;
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `scan_history_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="section-panel panel-M">
      <h3 style={{marginTop: 0}}>📜 スキャン履歴 (History)</h3>
      <div style={{ marginBottom: '10px', display: 'flex', gap: '5px' }}>
        <button onClick={loadHistory} className="tool-btn" style={{background: '#17a2b8'}}>🔄 Refresh</button>
        <button onClick={handleExport} className="tool-btn" style={{background: '#ffc107', color: 'black'}}>📤 Export CSV</button>
        <button onClick={handleClear} className="tool-btn" style={{ background: '#dc3545' }}>🗑️ Clear All</button>
      </div>

      <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px' }}>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>No scans yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead style={{ background: '#f8f9fa', position: 'sticky', top: 0, zIndex: 1 }}>
              <tr>
                <th style={{ padding: '8px', borderBottom: '2px solid #ddd', textAlign: 'left' }}>Code</th>
                <th style={{ padding: '8px', borderBottom: '2px solid #ddd', textAlign: 'left' }}>Product</th>
                <th style={{ padding: '8px', borderBottom: '2px solid #ddd', textAlign: 'left' }}>Time</th>
                <th style={{ padding: '8px', borderBottom: '2px solid #ddd', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((scan) => (
                <tr key={scan.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px' }}>
                    <strong>{scan.code}</strong><br/>
                    <small style={{ color: '#888' }}>{scan.format}</small>
                  </td>
                  <td style={{ padding: '8px' }}>
                    {getProductName(scan.code) || <span style={{ color: '#aaa' }}>Unknown</span>}
                  </td>
                  <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
                    {new Date(scan.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button
                        onClick={() => handleDelete(scan.id!)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2em' }}
                        title="Delete"
                    >
                        🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default HistoryList;
