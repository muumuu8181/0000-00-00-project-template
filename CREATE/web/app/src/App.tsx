import React, { useState, useEffect } from 'react';
import { Task, Project, Tag } from './types';
import * as db from './db';
import Sidebar from './components/Sidebar';
import TaskList from './components/TaskList';
import Stats from './components/Stats';
import TaskForm from './components/TaskForm';
import { Plus, BarChart2, RefreshCw } from 'lucide-react';
import { login, logout, auth } from './firebase';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | 'all'>('all');
  const [selectedTagId, setSelectedTagId] = useState<string | 'all'>('all');
  const [view, setView] = useState<'tasks' | 'stats'>('tasks');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadData();
    auth.onAuthStateChanged((u) => setUser(u));
  }, []);

  const loadData = async () => {
    try {
      const t = await db.getAllTasks();
      const p = await db.getAllProjects();
      const tg = await db.getAllTags();
      setTasks(t);
      setProjects(p);
      setTags(tg);
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const handleAddTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      const updated = { ...editingTask, ...taskData };
      await db.updateTask(updated);
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
    } else {
      const newTask = await db.addTask(taskData);
      setTasks([...tasks, newTask]);
    }
    setIsFormOpen(false);
    setEditingTask(undefined);
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await db.deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      const updated = { ...task, completed };
      await db.updateTask(updated);
      setTasks(tasks.map(t => t.id === id ? updated : t));
    }
  };

  const handleSubtaskToggle = async (taskId: string, subtaskId: string, completed: boolean) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        const updatedSubtasks = task.subtasks.map(st => st.id === subtaskId ? { ...st, completed } : st);
        const updated = { ...task, subtasks: updatedSubtasks };
        await db.updateTask(updated);
        setTasks(tasks.map(t => t.id === taskId ? updated : t));
    }
  };

  const handleAddProject = async () => {
    const name = prompt('Project Name:');
    if (name) {
      const color = '#' + Math.floor(Math.random()*16777215).toString(16);
      const newProject = await db.addProject({ name, color });
      setProjects([...projects, newProject]);
    }
  };

  const handleAddTag = async () => {
    const name = prompt('Tag Name:');
    if (name) {
      const color = '#' + Math.floor(Math.random()*16777215).toString(16);
      const newTag = await db.addTag({ name, color });
      setTags([...tags, newTag]);
    }
  };

  const handleLogin = async () => {
    try {
      await login();
    } catch (e) {
      alert('Login failed');
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="app-container">
      <div style={{ width: '250px', display: 'flex', flexDirection: 'column', borderRight: '1px solid #e5e7eb' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>ToDo App</h1>
          {user ? (
            <div style={{ fontSize: '12px', marginTop: '8px' }}>
              Logged in as {user.displayName}
              <button onClick={handleLogout} className="btn btn-ghost" style={{ padding: '0 4px', marginLeft: '4px' }}>Logout</button>
            </div>
          ) : (
            <button onClick={handleLogin} className="btn btn-primary" style={{ marginTop: '8px', width: '100%', fontSize: '12px' }}>
              Sign in to Sync
            </button>
          )}
        </div>

        <Sidebar
          projects={projects}
          tags={tags}
          selectedProjectId={selectedProjectId}
          selectedTagId={selectedTagId}
          onSelectProject={(id) => { setSelectedProjectId(id); setSelectedTagId('all'); setView('tasks'); }}
          onSelectTag={(id) => { setSelectedTagId(id); setSelectedProjectId('all'); setView('tasks'); }}
          onAddProject={handleAddProject}
          onAddTag={handleAddTag}
        />

        <div style={{ padding: '20px', marginTop: 'auto', borderTop: '1px solid #e5e7eb' }}>
           <div
            className={`nav-item ${view === 'stats' ? 'active' : ''}`}
            onClick={() => setView('stats')}
          >
            <BarChart2 size={18} className="nav-icon" />
            Statistics
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="header">
          <h2 style={{ margin: 0 }}>
            {view === 'stats' ? 'Statistics' :
             selectedProjectId !== 'all' ? `Project: ${projects.find(p => p.id === selectedProjectId)?.name}` :
             selectedTagId !== 'all' ? `Tag: ${tags.find(t => t.id === selectedTagId)?.name}` :
             'All Tasks'}
          </h2>
          {view === 'tasks' && (
            <button className="btn btn-primary" onClick={() => { setEditingTask(undefined); setIsFormOpen(true); }}>
              <Plus size={16} style={{ marginRight: '4px' }} />
              New Task
            </button>
          )}
        </div>

        {view === 'stats' ? (
          <Stats tasks={tasks} />
        ) : (
          <TaskList
            tasks={tasks}
            projects={projects}
            tags={tags}
            selectedProjectId={selectedProjectId}
            selectedTagId={selectedTagId}
            onTaskUpdate={async (task) => {
              await db.updateTask(task);
              setTasks(tasks.map(t => t.id === task.id ? task : t));
            }}
            onTaskDelete={handleDeleteTask}
            onEditTask={(task) => { setEditingTask(task); setIsFormOpen(true); }}
            onTaskToggle={handleToggleTask}
            onSubtaskToggle={handleSubtaskToggle}
          />
        )}
      </div>

      {isFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginTop: 0 }}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
            <TaskForm
              initialTask={editingTask}
              projects={projects}
              tags={tags}
              onSubmit={handleAddTask}
              onCancel={() => { setIsFormOpen(false); setEditingTask(undefined); }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
