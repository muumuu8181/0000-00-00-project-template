import React, { useState, useEffect } from 'react';

const EventModal = ({ isOpen, onClose, onSave, onDelete, initialData }) => {
  const [formData, setFormData] = useState({
    title: '',
    start: '',
    end: '',
    allDay: true,
    description: '',
    rruleFreq: 'none',
    reminder: 0
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Convert dates to input-friendly format
        const toLocalISO = (date) => {
          if (!date) return '';
          const offset = date.getTimezoneOffset() * 60000;
          return new Date(date.getTime() - offset).toISOString().slice(0, 16);
        };

        const toDateString = (date) => {
            if (!date) return '';
            const offset = date.getTimezoneOffset() * 60000;
            return new Date(date.getTime() - offset).toISOString().slice(0, 10);
        }

        setFormData({
          id: initialData.id,
          title: initialData.title || '',
          start: initialData.allDay ? toDateString(initialData.start) : toLocalISO(initialData.start),
          end: initialData.end ? (initialData.allDay ? toDateString(initialData.end) : toLocalISO(initialData.end)) : '',
          allDay: initialData.allDay,
          description: initialData.extendedProps?.description || '',
          rruleFreq: initialData._def?.recurringDef?.typeData?.rruleSet?.dtstart ? 'weekly' : 'none', // Very basic detection, needs improvement for real rrule editing
          reminder: initialData.extendedProps?.reminder || 0
        });
      } else {
         // Reset for new event
         const now = new Date();
         const toLocalISO = (date) => {
            const offset = date.getTimezoneOffset() * 60000;
            return new Date(date.getTime() - offset).toISOString().slice(0, 16);
          };
         setFormData({
             title: '',
             start: toLocalISO(now),
             end: '',
             allDay: false,
             description: '',
             rruleFreq: 'none',
             reminder: 0
         });
      }
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>{initialData && initialData.id ? '予定を編集' : '新しい予定'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>タイトル:</label>
            <input
              type="text"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.allDay}
                onChange={e => setFormData({...formData, allDay: e.target.checked})}
              />
              終日
            </label>
          </div>

          <div className="form-group">
            <label>開始:</label>
            <input
              type={formData.allDay ? "date" : "datetime-local"}
              value={formData.start}
              onChange={e => setFormData({...formData, start: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>終了:</label>
            <input
              type={formData.allDay ? "date" : "datetime-local"}
              value={formData.end}
              onChange={e => setFormData({...formData, end: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>繰り返し:</label>
            <select value={formData.rruleFreq} onChange={e => setFormData({...formData, rruleFreq: e.target.value})}>
              <option value="none">なし</option>
              <option value="daily">毎日</option>
              <option value="weekly">毎週</option>
              <option value="monthly">毎月</option>
              <option value="yearly">毎年</option>
            </select>
          </div>

          <div className="form-group">
            <label>リマインダー:</label>
            <select value={formData.reminder} onChange={e => setFormData({...formData, reminder: parseInt(e.target.value)})}>
              <option value={0}>なし</option>
              <option value={10}>10分前</option>
              <option value={30}>30分前</option>
              <option value={60}>1時間前</option>
              <option value={1440}>1日前</option>
            </select>
          </div>

          <div className="form-group">
            <label>詳細:</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="save-btn">保存</button>
            <button type="button" onClick={onClose} className="cancel-btn">キャンセル</button>
            {initialData && initialData.id && (
              <button type="button" onClick={() => onDelete(formData.id)} className="delete-btn">削除</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
