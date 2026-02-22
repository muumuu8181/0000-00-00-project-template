export interface User {
  id: string;
  username: string;
  password_hash: string;
  created_at: string;
}

export interface Role {
  id: string;
  name: string;
  parent_role_id?: string | null;
  description?: string;
}

export interface Permission {
  id: string;
  resource: string;
  action: string;
  description?: string;
}

export interface UserRole {
  user_id: string;
  role_id: string;
}

export interface RolePermission {
  role_id: string;
  permission_id: string;
}
