import React, { useState, ChangeEvent, useEffect } from 'react';
import { sendEmail, saveDraft } from '../services/mailService';
import { Attachment, getDB } from '../lib/db';
import { X, Paperclip, Send, Save, Lock } from 'lucide-react';

interface ComposeModalProps {
  onClose: () => void;
}

export const ComposeModal: React.FC<ComposeModalProps> = ({ onClose }) => {
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [sending, setSending] = useState(false);
  const [encrypt, setEncrypt] = useState(false);

  useEffect(() => {
    const loadSignature = async () => {
      const db = await getDB();
      const sig = await db.get('settings', 'signature');
      if (sig && sig.value) {
        setBody((prev) => (prev ? prev + '\n\n' : '') + sig.value);
      }
    };
    loadSignature();
  }, []);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newAttachments: Attachment[] = [];

      for (const file of files) {
        const reader = new FileReader();
        const content = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        newAttachments.push({
          name: file.name,
          type: file.type,
          content
        });
      }
      setAttachments([...attachments, ...newAttachments]);
    }
  };

  const handleSend = async () => {
    setSending(true);
    let content = body;
    let isEncrypted = false;
    if (encrypt) {
      // Simple Mock Encryption (Base64)
      content = btoa(unescape(encodeURIComponent(body)));
      isEncrypted = true;
    }
    await sendEmail({
      to,
      subject,
      body: content,
      attachments,
      from: 'me@example.com',
      encrypted: isEncrypted
    });
    setSending(false);
    onClose();
  };

  const handleDraft = async () => {
    await saveDraft({ to, subject, body, attachments, from: 'me@example.com' });
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{ background: 'white', width: '600px', height: '500px', borderRadius: '8px', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '18px' }}>New Message</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
        </div>

        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="email"
            placeholder="To"
            value={to}
            onChange={e => setTo(e.target.value)}
            style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
          />
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
          />
          <textarea
            placeholder="Write your message..."
            value={body}
            onChange={e => setBody(e.target.value)}
            style={{ flex: 1, padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', resize: 'none' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: '4px' }}>
              <Paperclip size={16} style={{ marginRight: '6px' }} /> Attach
              <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: '4px', background: encrypt ? '#e0e7ff' : 'white' }}>
              <Lock size={16} style={{ marginRight: '6px' }} />
              <input type="checkbox" checked={encrypt} onChange={e => setEncrypt(e.target.checked)} style={{ display: 'none' }} />
              Encrypt
            </label>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>
              {attachments.length > 0 ? `${attachments.length} files attached` : ''}
            </span>
          </div>
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={handleDraft} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', border: '1px solid #d1d5db', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>
            <Save size={16} style={{ marginRight: '6px' }} /> Save Draft
          </button>
          <button onClick={handleSend} disabled={sending} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            <Send size={16} style={{ marginRight: '6px' }} /> {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};
