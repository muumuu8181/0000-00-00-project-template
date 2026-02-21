export interface Snippet {
  id: string;
  title: string;
  content: string;
  description?: string;
  tags?: string[];
}

export interface Variable {
  name: string;
  value: string;
}
