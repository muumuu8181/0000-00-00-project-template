export type Priority = 'low' | 'medium' | 'high';
export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string; // 'inbox' or other project id
  tags: string[];
  priority: Priority;
  dueDate: string | null; // ISO Date string
  completed: boolean;
  recurring: {
    frequency: Frequency;
    interval?: number;
    endDate?: string;
  };
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  isSystem?: boolean; // e.g. Inbox
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}
