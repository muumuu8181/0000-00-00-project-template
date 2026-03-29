import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { updateCard, addComment, addAttachment } from '../store/boardSlice';
import { X, AlignLeft, Tag, Clock, MessageSquare, Paperclip, Send } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const COLORS = ['#61bd4f', '#f2d600', '#ff9f1a', '#eb5a46', '#c377e0', '#0079bf'];

interface CardModalProps {
  cardId: string;
  onClose: () => void;
}

const CardModal: React.FC<CardModalProps> = ({ cardId, onClose }) => {
  const dispatch = useAppDispatch();
  const card = useAppSelector((state) => state.board.cards[cardId]);
  const currentUser = useAppSelector((state) => state.user.currentUser);
  const userRole = currentUser.role;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description);
    }
  }, [card]);

  if (!card) return null;

  const handleSaveTitle = () => {
    if (title.trim() !== card.title) {
      dispatch(updateCard({ id: cardId, title: title.trim() }));
    }
  };

  const handleSaveDescription = () => {
    if (description.trim() !== card.description) {
      dispatch(updateCard({ id: cardId, description: description.trim() }));
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      dispatch(addComment({
        cardId,
        comment: {
          id: uuidv4(),
          userId: currentUser.id,
          userName: currentUser.name,
          text: newComment.trim(),
          createdAt: Date.now(),
        },
      }));
      setNewComment('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch(addAttachment({
          cardId,
          attachment: {
            id: uuidv4(),
            name: file.name,
            url: reader.result as string,
            type: file.type,
            size: file.size,
            uploadedAt: Date.now(),
          },
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <input
            className="modal-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSaveTitle}
            disabled={userRole !== 'admin'}
          />
        </div>

        <div className="modal-body">
          <div className="modal-main-column">
            {/* Description */}
            <div className="modal-section">
              <h4><AlignLeft size={16} /> Description</h4>
              {userRole === 'admin' ? (
                <textarea
                  className="modal-description-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={handleSaveDescription}
                  placeholder="Add a more detailed description..."
                  rows={4}
                />
              ) : (
                <div className="modal-description-view">
                  {description || 'No description provided.'}
                </div>
              )}
            </div>

            {/* Attachments */}
            <div className="modal-section">
              <h4><Paperclip size={16} /> Attachments</h4>
              <div className="attachments-list">
                {card.attachments.map((att) => (
                  <div key={att.id} className="attachment-item">
                    <div className="attachment-thumbnail">
                        {att.type.startsWith('image/') ? (
                            <img src={att.url} alt={att.name} />
                        ) : (
                            <div className="file-icon">{att.type.split('/')[1] || 'FILE'}</div>
                        )}
                    </div>
                    <div className="attachment-details">
                      <a href={att.url} download={att.name} className="attachment-name">
                        {att.name}
                      </a>
                      <span className="attachment-meta">
                        {new Date(att.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
                {card.attachments.length === 0 && <p className="empty-state">No attachments yet.</p>}
              </div>
            </div>

            {/* Comments */}
            <div className="modal-section">
              <h4><MessageSquare size={16} /> Comments</h4>

              <div className="comments-list">
                {card.comments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <span className="comment-author">{comment.userName}</span>
                      <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="comment-text">{comment.text}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddComment} className="comment-form">
                <textarea
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={2}
                />
                <button type="submit" disabled={!newComment.trim()}>
                  Send
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="modal-sidebar">
            <div className="sidebar-section">
              <h4><Tag size={16} /> Labels</h4>
              <div className="label-picker">
                {COLORS.map((color) => (
                  <div
                    key={color}
                    className={`label-option ${card.labels.includes(color) ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      if (userRole !== 'admin') return;
                      const newLabels = card.labels.includes(color)
                        ? card.labels.filter((l) => l !== color)
                        : [...card.labels, color];
                      dispatch(updateCard({ id: cardId, labels: newLabels }));
                    }}
                  >
                    {card.labels.includes(color) && '✓'}
                  </div>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <h4><Clock size={16} /> Due Date</h4>
              <input
                type="date"
                className="sidebar-input"
                disabled={userRole !== 'admin'}
                value={card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : ''}
                onChange={(e) => {
                  const date = e.target.valueAsDate;
                  dispatch(updateCard({ id: cardId, dueDate: date ? date.getTime() : null }));
                }}
              />
            </div>

             <div className="sidebar-section">
              <h4><Paperclip size={16} /> Add File</h4>
              <label className="sidebar-button file-upload-btn">
                Upload...
                <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={userRole !== 'admin'}
                    style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardModal;
