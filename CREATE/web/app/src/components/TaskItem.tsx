import React, { useState } from 'react';
import { Task, Subtask } from '../types';
import { Check, Trash2, Edit2, Clock, Repeat, ChevronDown, ChevronRight } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onSubtaskToggle: (taskId: string, subtaskId: string, completed: boolean) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleComplete, onDelete, onEdit, onSubtaskToggle }) => {
  const [expanded, setExpanded] = useState(false);

  const priorityColor = {
    high: 'red',
    medium: 'orange',
    low: 'green'
  };

  const handleCheckboxChange = () => {
    onToggleComplete(task.id, !task.completed);
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleCheckboxChange}
          style={{ marginRight: '12px' }}
        />

        <div className="task-content">
          <div className="task-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {task.title}
            {task.priority !== 'low' && (
              <span style={{ color: priorityColor[task.priority], fontSize: '10px', border: `1px solid ${priorityColor[task.priority]}`, padding: '0 4px', borderRadius: '4px' }}>
                {task.priority.toUpperCase()}
              </span>
            )}
            {task.recurring.frequency !== 'none' && (
              <Repeat size={14} color="#6b7280" />
            )}
          </div>

          <div className="task-meta">
            {task.dueDate && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span onClick={() => setExpanded(!expanded)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length} subtasks
                {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </span>
            )}
          </div>
        </div>

        <div className="task-actions" style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button className="btn btn-ghost" onClick={() => onEdit(task)}>
            <Edit2 size={16} />
          </button>
          <button className="btn btn-ghost" onClick={() => onDelete(task.id)} style={{ color: 'var(--danger-color)' }}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {expanded && task.subtasks.length > 0 && (
        <div className="subtasks-list" style={{ marginLeft: '32px', marginTop: '8px', width: '100%' }}>
          {task.subtasks.map(st => (
            <div key={st.id} style={{ display: 'flex', alignItems: 'center', padding: '4px 0' }}>
              <input
                type="checkbox"
                checked={st.completed}
                onChange={() => onSubtaskToggle(task.id, st.id, !st.completed)}
                style={{ marginRight: '8px' }}
              />
              <span style={{ textDecoration: st.completed ? 'line-through' : 'none', color: st.completed ? '#9ca3af' : 'inherit' }}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskItem;
