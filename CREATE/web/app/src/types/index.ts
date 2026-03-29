export interface Attachment {
  id: string;
  name: string;
  url: string; // Base64 or URL
  type: string;
  size: number;
  uploadedAt: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: number;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  labels: string[]; // Hex color codes or predefined label IDs
  dueDate?: number | null;
  attachments: Attachment[];
  comments: Comment[];
  createdAt: number;
}

export interface List {
  id: string;
  title: string;
  cards: string[]; // Array of Card IDs
  createdAt: number;
}

export interface Board {
  id: string;
  title: string;
  lists: string[]; // Array of List IDs
  createdAt: number;
}

export type Role = 'admin' | 'viewer';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar?: string;
}

// Normalized State Structure
export interface BoardState {
  boards: Record<string, Board>;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  boardOrder: string[]; // Order of boards to display
  activeBoardId: string | null;
}
