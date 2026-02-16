import React, { useState } from 'react';
import { compressImage } from '../utils/imageCompression';
import { ImageItem } from '../utils/mockData';

interface UploadModalProps {
  onClose: () => void;
  onUpload: (newImage: ImageItem) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUpload }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    setLoading(true);
    try {
      const compressedDataUrl = await compressImage(file);
      const newImage: ImageItem = {
        id: `img-${Date.now()}`,
        url: compressedDataUrl,
        title: title,
        date: new Date().toISOString(),
        tags: ['uploaded'], // Default tag
      };

      // CSRF Protection Note:
      // In a real application, we would send this data to a backend API.
      // We would include a CSRF token in the headers, e.g.:
      // headers: { 'X-CSRF-Token': getCsrfToken() }
      // Since this is a client-side demo, we just simulate the upload.

      onUpload(newImage);
      onClose();
    } catch (error) {
      console.error('Error compressing image:', error);
      alert('Failed to process image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Upload Image</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Image title"
            />
          </div>
          <div className="form-group">
            <label>File:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" disabled={loading || !file || !title}>
              {loading ? 'Processing...' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;