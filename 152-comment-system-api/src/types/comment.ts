export interface Comment {
  id: number;
  content: string;
  author_id: number;
  parent_id?: number;
  is_deleted: number;
  created_at: string;
  updated_at: string;
}

export interface CommentWithAuthor extends Comment {
  author_name: string;
  depth?: number;
  children?: CommentWithAuthor[];
  vote_score?: number;
  user_vote?: number;
}
