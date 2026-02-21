import { useEffect, useState } from 'react';
import { LinkReport } from '../core/types';

const getSuggestion = (status: number) => {
  if (status === 404) return 'Check if the page exists or fix the typo.';
  if (status === 500) return 'Server error. Try again later or contact admin.';
  if (status === 403) return 'Forbidden. Check permissions or login status.';
  if (status === 401) return 'Unauthorized. You need to log in.';
  if (status === 0) return 'Network error or CORS issue. Server might be down.';
  return 'Review the link manually.';
};

export default function App() {
  const [reports, setReports] = useState<LinkReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'broken'>('broken');

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTabId = tabs[0]?.id;
      if (currentTabId) {
        loadData(currentTabId);

        chrome.storage.onChanged.addListener((changes, area) => {
          if (area === 'local' && changes[`scan_${currentTabId}`]) {
            setReports(changes[`scan_${currentTabId}`].newValue || []);
            setLoading(false);
          }
        });
      } else {
        setLoading(false);
      }
    });
  }, []);

  const loadData = (id: number) => {
    chrome.storage.local.get([`scan_${id}`], (result) => {
      if (result[`scan_${id}`]) {
        setReports(result[`scan_${id}`]);
      }
      setLoading(false);
    });
  };

  const filteredReports = reports.filter((r) => {
    if (filter === 'broken') {
      return r.status && !r.status.ok;
    }
    return true;
  });

  const brokenCount = reports.filter((r) => r.status && !r.status.ok).length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '16px',
        backgroundColor: '#fff',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          borderBottom: '1px solid #eee',
          paddingBottom: '8px',
        }}
      >
        <h1 style={{ fontSize: '18px', margin: 0, color: '#333' }}>
          Broken Link Validator
        </h1>
        <div
          style={{
            fontSize: '14px',
            backgroundColor: brokenCount > 0 ? '#FFEBEE' : '#E8F5E9',
            color: brokenCount > 0 ? '#C62828' : '#2E7D32',
            padding: '4px 8px',
            borderRadius: '12px',
            fontWeight: 'bold',
          }}
        >
          {brokenCount} Broken
        </div>
      </header>

      <div style={{ marginBottom: '16px', display: 'flex', gap: '16px' }}>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            fontWeight: filter === 'all' ? 'bold' : 'normal',
          }}
        >
          <input
            type="radio"
            checked={filter === 'all'}
            onChange={() => setFilter('all')}
            style={{ marginRight: '6px' }}
          />
          All Links ({reports.length})
        </label>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            fontWeight: filter === 'broken' ? 'bold' : 'normal',
          }}
        >
          <input
            type="radio"
            checked={filter === 'broken'}
            onChange={() => setFilter('broken')}
            style={{ marginRight: '6px' }}
          />
          Broken Only ({brokenCount})
        </label>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Scanning...</p>
        ) : filteredReports.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              color: '#666',
              marginTop: '32px',
            }}
          >
            {filter === 'broken'
              ? 'No broken links found! 🎉'
              : 'No links found on this page.'}
          </div>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {filteredReports.map((report, i) => {
              const status = report.status;
              const isError = status && !status.ok;
              const statusColor = isError ? '#C62828' : '#2E7D32';
              const bgColor = isError ? '#FFEBEE' : '#E8F5E9';

              return (
                <li
                  key={i}
                  style={{
                    marginBottom: '12px',
                    borderBottom: '1px solid #eee',
                    paddingBottom: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '4px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 'bold',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: bgColor,
                        color: statusColor,
                      }}
                    >
                      {status?.statusCode || (status?.error ? 'ERR' : '...')}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        color: '#666',
                        marginLeft: '8px',
                      }}
                    >
                      {status?.statusText || status?.error || 'Checking...'}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      wordBreak: 'break-all',
                      lineHeight: '1.4',
                    }}
                  >
                    <a
                      href={report.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#1565C0',
                        textDecoration: 'none',
                      }}
                    >
                      {report.url}
                    </a>
                  </div>
                  {isError && status && (
                    <div
                      style={{
                        marginTop: '6px',
                        fontSize: '12px',
                        color: '#E65100',
                        display: 'flex',
                        alignItems: 'start',
                      }}
                    >
                      <span style={{ marginRight: '6px' }}>💡</span>
                      {getSuggestion(status.statusCode)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
