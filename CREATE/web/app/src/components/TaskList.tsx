import React, { useMemo } from 'react';
import { Task, Project, Tag, Priority } from '../types';
import TaskItem from './TaskItem';
import { Filter } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  projects: Project[];
  tags: Tag[];
  selectedProjectId: string | 'all';
  selectedTagId: string | 'all';
  onTaskUpdate: (task: Task) => void;
  onTaskDelete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onTaskToggle: (id: string, completed: boolean) => void;
  onSubtaskToggle: (taskId: string, subtaskId: string, completed: boolean) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  projects,
  tags,
  selectedProjectId,
  selectedTagId,
  onTaskUpdate,
  onTaskDelete,
  onEditTask,
  onTaskToggle,
  onSubtaskToggle
}) => {
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (selectedProjectId !== 'all' && task.projectId !== selectedProjectId) return false;
      if (selectedTagId !== 'all' && !task.tags.includes(selectedTagId)) return false;
      return true;
    });
  }, [tasks, selectedProjectId, selectedTagId]);

  const activeTasks = filteredTasks.filter(t => !t.completed);
  const completedTasks = filteredTasks.filter(t => t.completed);

  return (
    <div className="task-list-container">
      <h2 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Tasks
        <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
          ({activeTasks.length} active, {completedTasks.length} completed)
        </span>
      </h2>

      <div className="task-list">
        {activeTasks.length === 0 && completedTasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No tasks found.
          </div>
        )}

        {activeTasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onTaskToggle}
            onDelete={onTaskDelete}
            onEdit={onEditTask}
            onSubtaskToggle={onSubtaskToggle}
          />
        ))}

        {completedTasks.length > 0 && (
          <>
            <h3 style={{ marginTop: '24px', fontSize: '16px', color: 'var(--text-secondary)' }}>Completed</h3>
            {completedTasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onTaskToggle}
                onDelete={onTaskDelete}
                onEdit={onEditTask}
                onSubtaskToggle={onSubtaskToggle}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default TaskList;
