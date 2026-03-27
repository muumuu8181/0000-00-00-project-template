import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Task, Project, Tag } from './types';
import { v4 as uuidv4 } from 'uuid';

interface TodoDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-project': string; 'by-tag': string[] };
  };
  projects: {
    key: string;
    value: Project;
  };
  tags: {
    key: string;
    value: Tag;
  };
}

const DB_NAME = 'todo-app-db';
const DB_VERSION = 1;

export const initDB = async (): Promise<IDBPDatabase<TodoDB>> => {
  return openDB<TodoDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Tasks store
      if (!db.objectStoreNames.contains('tasks')) {
        const store = db.createObjectStore('tasks', { keyPath: 'id' });
        store.createIndex('by-project', 'projectId');
        store.createIndex('by-tag', 'tags', { multiEntry: true });
      }

      // Projects store
      if (!db.objectStoreNames.contains('projects')) {
        const store = db.createObjectStore('projects', { keyPath: 'id' });
        // Add default Inbox project
        store.put({ id: 'inbox', name: 'Inbox', color: '#6366f1', isSystem: true });
      }

      // Tags store
      if (!db.objectStoreNames.contains('tags')) {
        db.createObjectStore('tags', { keyPath: 'id' });
      }
    },
  });
};

// Task Operations
export const getAllTasks = async (): Promise<Task[]> => {
  const db = await initDB();
  return db.getAll('tasks');
};

export const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> => {
  const db = await initDB();
  const newTask: Task = {
    ...task,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await db.add('tasks', newTask);
  return newTask;
};

export const updateTask = async (task: Task): Promise<Task> => {
  const db = await initDB();
  const updatedTask = { ...task, updatedAt: new Date().toISOString() };
  await db.put('tasks', updatedTask);
  return updatedTask;
};

export const deleteTask = async (id: string): Promise<void> => {
  const db = await initDB();
  await db.delete('tasks', id);
};

// Project Operations
export const getAllProjects = async (): Promise<Project[]> => {
  const db = await initDB();
  return db.getAll('projects');
};

export const addProject = async (project: Omit<Project, 'id'>): Promise<Project> => {
  const db = await initDB();
  const newProject: Project = { ...project, id: uuidv4() };
  await db.add('projects', newProject);
  return newProject;
};

export const deleteProject = async (id: string): Promise<void> => {
    const db = await initDB();
    await db.delete('projects', id);
    // Move tasks in this project to Inbox? Or delete?
    // For now, let's move them to inbox or just keep them orphaned (which might be bad)
    // Moving to inbox logic should be in the app logic layer or transaction here.
    const tx = db.transaction('tasks', 'readwrite');
    const index = tx.store.index('by-project');
    let cursor = await index.openCursor(id);
    while (cursor) {
        const task = cursor.value;
        task.projectId = 'inbox';
        task.updatedAt = new Date().toISOString();
        await cursor.update(task);
        cursor = await cursor.continue();
    }
    await tx.done;
}


// Tag Operations
export const getAllTags = async (): Promise<Tag[]> => {
  const db = await initDB();
  return db.getAll('tags');
};

export const addTag = async (tag: Omit<Tag, 'id'>): Promise<Tag> => {
  const db = await initDB();
  const newTag: Tag = { ...tag, id: uuidv4() };
  await db.add('tags', newTag);
  return newTag;
};

export const deleteTag = async (id: string): Promise<void> => {
    const db = await initDB();
    await db.delete('tags', id);
    // Remove tag from all tasks
    const tx = db.transaction('tasks', 'readwrite');
    let cursor = await tx.store.openCursor();
    while (cursor) {
        const task = cursor.value;
        if (task.tags.includes(id)) {
            task.tags = task.tags.filter(t => t !== id);
            task.updatedAt = new Date().toISOString();
            await cursor.update(task);
        }
        cursor = await cursor.continue();
    }
    await tx.done;
}
