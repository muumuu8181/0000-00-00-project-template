export interface User {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
}

export interface UserPayload {
  id: number;
  username: string;
}
