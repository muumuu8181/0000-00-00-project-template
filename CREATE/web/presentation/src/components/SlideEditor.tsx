import React from 'react';
import { Slide } from '../types';
import MediaEmbed from './MediaEmbed';

interface SlideEditorProps {
  slide: Slide;
  onChange: (slide: Slide) => void;
}

const SlideEditor: React.FC<SlideEditorProps> = ({ slide, onChange }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange({ ...slide, [name]: value });
  };

  return (
    <div className="slide-editor" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2>Edit Slide</h2>

      <div className="form-group">
        <label style={{ display: 'block', marginBottom: '5px' }}>Type</label>
        <select name="type" value={slide.type} onChange={handleChange} style={{ width: '100%', padding: '8px', marginBottom: '15px' }}>
          <option value="title">Title Slide</option>
          <option value="content">Content Slide</option>
          <option value="image">Image Slide</option>
          <option value="pdf">PDF Slide</option>
        </select>
      </div>

      <div className="form-group">
        <label style={{ display: 'block', marginBottom: '5px' }}>Title</label>
        <input
          type="text"
          name="title"
          value={slide.title || ''}
          onChange={handleChange}
          placeholder="Slide Title"
          style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
        />
      </div>

      {(slide.type === 'title' || slide.type === 'content') && (
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '5px' }}>Content (Markdown supported)</label>
          <textarea
            name="content"
            value={slide.content || ''}
            onChange={handleChange}
            rows={10}
            placeholder="Enter content here..."
            style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
          />
        </div>
      )}

      {slide.type === 'image' && (
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '5px' }}>Image URL</label>
          <input
            type="text"
            name="imageUrl"
            value={slide.imageUrl || ''}
            onChange={handleChange}
            placeholder="https://example.com/image.png"
            style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
          />
          {slide.imageUrl && (
            <div style={{ marginTop: '10px', border: '1px solid #ddd', padding: '5px' }}>
              <img src={slide.imageUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px' }} />
            </div>
          )}
        </div>
      )}

      {slide.type === 'pdf' && (
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '5px' }}>PDF URL</label>
          <input
            type="text"
            name="pdfUrl"
            value={slide.pdfUrl || ''}
            onChange={handleChange}
            placeholder="https://example.com/sample.pdf"
            style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
          />
          <label style={{ display: 'block', marginBottom: '5px' }}>Page Number</label>
           <input
            type="number"
            name="pageNumber"
            value={slide.pageNumber || 1}
            onChange={handleChange}
            min={1}
            style={{ width: '100%', padding: '8px', marginBottom: '15px', boxSizing: 'border-box' }}
          />
          {slide.pdfUrl && (
            <div style={{ marginTop: '10px', border: '1px solid #ddd', padding: '5px', textAlign: 'center' }}>
              <small>Preview:</small>
              <MediaEmbed url={slide.pdfUrl} pageNumber={slide.pageNumber || 1} />
            </div>
          )}
        </div>
      )}

      <div className="form-group">
        <label style={{ display: 'block', marginBottom: '5px' }}>Transition</label>
        <select name="transition" value={slide.transition || 'slide'} onChange={handleChange} style={{ width: '100%', padding: '8px', marginBottom: '15px' }}>
          <option value="none">None</option>
          <option value="fade">Fade</option>
          <option value="slide">Slide</option>
          <option value="convex">Convex</option>
          <option value="concave">Concave</option>
          <option value="zoom">Zoom</option>
        </select>
      </div>

      <div className="form-group">
        <label style={{ display: 'block', marginBottom: '5px' }}>Background Color</label>
        <input
          type="color"
          name="background"
          value={slide.background || '#000000'}
          onChange={handleChange}
          style={{ width: '100%', padding: '0', height: '40px', marginBottom: '15px' }}
        />
      </div>

    </div>
  );
};

export default SlideEditor;
