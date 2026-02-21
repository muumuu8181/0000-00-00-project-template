export interface Snippet {
  id: string;
  title: string;
  content: string;
  tags: string[];
  variables: string[];
  createdAt: number;
  updatedAt: number;
}

export type SnippetFormValues = Omit<Snippet, 'id' | 'createdAt' | 'updatedAt'>;
