import React, { useState, useEffect } from 'react';
import { Task, Project, Tag, Priority, Frequency, Subtask } from '../types';
import { Plus, Trash2, X } from 'lucide-react';

interface TaskFormProps {
  initialTask?: Task;
  projects: Project[];
  tags: Tag[];
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ initialTask, projects, tags, onSubmit, onCancel }) => {
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [projectId, setProjectId] = useState(initialTask?.projectId || 'inbox');
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTask?.tags || []);
  const [priority, setPriority] = useState<Priority>(initialTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ? new Date(initialTask.dueDate).toISOString().slice(0, 16) : '');
  const [recurringFrequency, setRecurringFrequency] = useState<Frequency>(initialTask?.recurring?.frequency || 'none');
  const [subtasks, setSubtasks] = useState<Subtask[]>(initialTask?.subtasks || []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description,
      projectId,
      tags: selectedTags,
      priority,
      dueDate: dueDate || null,
      recurring: { frequency: recurringFrequency },
      subtasks,
      completed: initialTask?.completed || false,
    });
  };

  const addSubtask = () => {
    setSubtasks([...subtasks, { id: crypto.randomUUID(), title: '', completed: false }]);
  };

  const updateSubtask = (id: string, title: string) => {
    setSubtasks(subtasks.map(st => st.id === id ? { ...st, title } : st));
  };

  const removeSubtask = (id: string) => {
    setSubtasks(subtasks.filter(st => st.id !== id));
  };

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Project</label>
        <select
          className="form-select"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
        >
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Tags</label>
        <div className="tags-select">
          {tags.map(tag => (
            <span
              key={tag.id}
              className={`tag-badge ${selectedTags.includes(tag.id) ? 'selected' : ''}`}
              style={{
                backgroundColor: selectedTags.includes(tag.id) ? tag.color : '#e5e7eb',
                color: selectedTags.includes(tag.id) ? 'white' : 'black',
                cursor: 'pointer',
                border: '1px solid transparent'
              }}
              onClick={() => toggleTag(tag.id)}
            >
              {tag.name}
            </span>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Priority</label>
        <select
          className="form-select"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Due Date</label>
        <input
          type="datetime-local"
          className="form-input"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Recurring</label>
        <select
          className="form-select"
          value={recurringFrequency}
          onChange={(e) => setRecurringFrequency(e.target.value as Frequency)}
        >
          <option value="none">None</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Subtasks</label>
        {subtasks.map(st => (
          <div key={st.id} className="subtask-row" style={{ display: 'flex', marginBottom: '8px' }}>
            <input
              type="text"
              className="form-input"
              value={st.title}
              onChange={(e) => updateSubtask(st.id, e.target.value)}
              placeholder="Subtask title"
            />
            <button type="button" className="btn btn-ghost" onClick={() => removeSubtask(st.id)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-ghost" onClick={addSubtask}>
          <Plus size={16} /> Add Subtask
        </button>
      </div>

      <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Task</button>
      </div>
    </form>
  );
};

export default TaskForm;
