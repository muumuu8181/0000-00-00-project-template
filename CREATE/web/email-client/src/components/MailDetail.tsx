import React, { useEffect, useState } from 'react';
import { getEmail, deleteEmail } from '../services/mailService';
import { Email } from '../lib/db';
import { Trash2, Reply, Paperclip, Lock, Unlock } from 'lucide-react';

interface MailDetailProps {
  emailId: number | null;
}

export const MailDetail: React.FC<MailDetailProps> = ({ emailId }) => {
  const [email, setEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(false);
  const [decryptedBody, setDecryptedBody] = useState<string | null>(null);

  useEffect(() => {
    if (emailId) {
      setLoading(true);
      getEmail(emailId).then(e => {
        setEmail(e || null);
        setDecryptedBody(null);
        setLoading(false);
      });
    } else {
      setEmail(null);
    }
  }, [emailId]);

  const handleDelete = async () => {
    if (emailId) {
      await deleteEmail(emailId);
      setEmail(null); // Or trigger refresh in parent
    }
  };

  if (!emailId) return <div style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>Select an email to view</div>;
  if (loading) return <div style={{ flex: 2, padding: '20px' }}>Loading...</div>;
  if (!email) return <div style={{ flex: 2, padding: '20px' }}>Email not found</div>;

  return (
    <div style={{ flex: 2, padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto', background: 'white' }}>
      <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '16px', marginBottom: '16px' }}>
        <h2 style={{ margin: '0 0 12px 0', fontSize: '20px', color: '#111827' }}>{email.subject}</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div>
            <span style={{ fontWeight: 600, marginRight: '8px' }}>From:</span>
            <span>{email.from}</span>
          </div>
          <div style={{ color: '#6b7280', fontSize: '14px' }}>
            {new Date(email.date).toLocaleString()}
          </div>
        </div>
        <div>
           <span style={{ fontWeight: 600, marginRight: '8px' }}>To:</span>
           <span>{email.to}</span>
        </div>
      </div>

      <div style={{ flex: 1, lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
        {email.encrypted && !decryptedBody ? (
            <div style={{ background: '#fef3c7', padding: '16px', borderRadius: '4px', border: '1px solid #fcd34d', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#92400e', fontWeight: 600 }}>
                    <Lock size={16} /> Encrypted Message
                </div>
                <div style={{ fontSize: '14px', color: '#b45309' }}>
                    The contents of this message are hidden.
                </div>
                <button
                    onClick={() => {
                        try {
                            setDecryptedBody(decodeURIComponent(escape(atob(email.body))));
                        } catch (e) {
                            alert('Decryption failed');
                        }
                    }}
                    style={{ padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', background: 'white', border: '1px solid #fcd34d', borderRadius: '4px' }}
                >
                    <Unlock size={14} /> Decrypt
                </button>
            </div>
        ) : (
            decryptedBody || email.body
        )}
      </div>

      {email.attachments && email.attachments.length > 0 && (
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
              <div style={{ fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
                  <Paperclip size={16} style={{ marginRight: '6px' }} />
                  Attachments ({email.attachments.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {email.attachments.map((att, idx) => (
                      <div key={idx} style={{ padding: '8px', border: '1px solid #e5e7eb', borderRadius: '4px', fontSize: '14px' }}>
                          <div>{att.name}</div>
                          {/* Mock download link since it's base64 */}
                          <a href={att.content} download={att.name} style={{ color: '#2563eb', fontSize: '12px' }}>Download</a>
                      </div>
                  ))}
              </div>
          </div>
      )}

      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
        <button style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer' }}>
            <Reply size={16} style={{ marginRight: '6px' }} /> Reply
        </button>
        <button onClick={handleDelete} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', border: '1px solid #fca5a5', borderRadius: '4px', background: '#fee2e2', color: '#b91c1c', cursor: 'pointer' }}>
            <Trash2 size={16} style={{ marginRight: '6px' }} /> Delete
        </button>
      </div>
    </div>
  );
};
