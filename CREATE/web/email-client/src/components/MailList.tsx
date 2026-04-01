import React, { useEffect, useState } from 'react';
import { fetchEmails, syncEmails, searchEmails } from '../services/mailService';
import { Email } from '../lib/db';
import { Search, RefreshCw, Mail } from 'lucide-react';

interface MailListProps {
  folderId: string;
  onSelectEmail: (id: number) => void;
}

export const MailList: React.FC<MailListProps> = ({ folderId, onSelectEmail }) => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadEmails = async () => {
    setLoading(true);
    let list;
    if (searchQuery) {
        list = await searchEmails(searchQuery);
    } else {
        list = await fetchEmails(folderId);
    }
    setEmails(list);
    setLoading(false);
  };

  useEffect(() => {
    loadEmails();
  }, [folderId, searchQuery]);

  const handleSync = async () => {
    setLoading(true);
    await syncEmails();
    await loadEmails();
    setLoading(false);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid #e5e7eb', maxWidth: '400px' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'white', border: '1px solid #d1d5db', borderRadius: '6px', padding: '8px' }}>
          <Search size={16} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', marginLeft: '8px', flex: 1 }}
          />
        </div>
        <button onClick={handleSync} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}>
            <RefreshCw size={14} style={{ marginRight: '6px' }} /> Sync
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>Loading...</div>
        ) : emails.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>No emails found</div>
        ) : (
            emails.map((email) => (
                <div
                    key={email.id}
                    onClick={() => email.id && onSelectEmail(email.id)}
                    style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f3f4f6',
                        cursor: 'pointer',
                        background: email.read ? 'white' : '#f0f9ff'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px', color: '#111827' }}>{email.from}</span>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>
                            {new Date(email.date).toLocaleDateString()}
                        </span>
                    </div>
                    <div style={{ fontWeight: email.read ? 400 : 600, fontSize: '14px', marginBottom: '4px' }}>
                        {email.subject || '(No Subject)'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {email.body.substring(0, 50)}...
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};
