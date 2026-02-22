import db from '../db';
import { User, Role, Permission } from '../models/types';
import { randomUUID } from 'crypto';

export class RBACService {
  // Cache to store access check results: `${userId}:${resource}:${action}` -> boolean
  private accessCache: Map<string, boolean> = new Map();

  // Users
  createUser(username: string, passwordHash: string): User {
    const id = randomUUID();
    const stmt = db.prepare(
      'INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)',
    );
    stmt.run(id, username, passwordHash);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User;
    return user;
  }

  getUserByUsername(username: string): User | undefined {
    return db
      .prepare('SELECT * FROM users WHERE username = ?')
      .get(username) as User | undefined;
  }

  getUserById(id: string): User | undefined {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as
      | User
      | undefined;
  }

  // Roles
  createRole(name: string, description?: string, parentRoleId?: string): Role {
    const id = randomUUID();
    const stmt = db.prepare(
      'INSERT INTO roles (id, name, description, parent_role_id) VALUES (?, ?, ?, ?)',
    );
    stmt.run(id, name, description, parentRoleId || null);
    return { id, name, description, parent_role_id: parentRoleId || null };
  }

  getRoleByName(name: string): Role | undefined {
    return db.prepare('SELECT * FROM roles WHERE name = ?').get(name) as
      | Role
      | undefined;
  }

  getRoleById(id: string): Role | undefined {
    return db.prepare('SELECT * FROM roles WHERE id = ?').get(id) as
      | Role
      | undefined;
  }

  getRoles(): Role[] {
    return db.prepare('SELECT * FROM roles').all() as Role[];
  }

  // Permissions
  createPermission(
    resource: string,
    action: string,
    description?: string,
  ): Permission {
    const id = randomUUID();
    const stmt = db.prepare(
      'INSERT INTO permissions (id, resource, action, description) VALUES (?, ?, ?, ?)',
    );
    stmt.run(id, resource, action, description);
    return { id, resource, action, description };
  }

  getPermissionByResourceAction(
    resource: string,
    action: string,
  ): Permission | undefined {
    return db
      .prepare('SELECT * FROM permissions WHERE resource = ? AND action = ?')
      .get(resource, action) as Permission | undefined;
  }

  getPermissions(): Permission[] {
    return db.prepare('SELECT * FROM permissions').all() as Permission[];
  }

  // Assignments
  assignRoleToUser(userId: string, roleId: string): void {
    const stmt = db.prepare(
      'INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
    );
    stmt.run(userId, roleId);
    this.invalidateCache();
  }

  assignPermissionToRole(roleId: string, permissionId: string): void {
    const stmt = db.prepare(
      'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
    );
    stmt.run(roleId, permissionId);
    this.invalidateCache();
  }

  getUserRoles(userId: string): Role[] {
    return db
      .prepare(
        `
          SELECT r.* FROM roles r
          JOIN user_roles ur ON r.id = ur.role_id
          WHERE ur.user_id = ?
      `,
      )
      .all(userId) as Role[];
  }

  getRolePermissions(roleId: string): Permission[] {
    return db
      .prepare(
        `
          SELECT p.* FROM permissions p
          JOIN role_permissions rp ON p.id = rp.permission_id
          WHERE rp.role_id = ?
      `,
      )
      .all(roleId) as Permission[];
  }

  // Cache management
  public invalidateCache(): void {
    this.accessCache.clear();
    console.log('RBAC Cache invalidated');
  }

  // Core Access Check
  checkAccess(userId: string, resource: string, action: string): boolean {
    const cacheKey = `${userId}:${resource}:${action}`;
    if (this.accessCache.has(cacheKey)) {
      return this.accessCache.get(cacheKey)!;
    }

    // CTE to traverse role hierarchy (roles inherit permissions from parent roles)
    // If User has Role A, and Role A has parent Role B, User has permissions of A and B.
    const stmt = db.prepare(`
      WITH RECURSIVE role_hierarchy(id) AS (
        SELECT role_id FROM user_roles WHERE user_id = ?
        UNION ALL
        SELECT r.parent_role_id
        FROM roles r
        JOIN role_hierarchy rh ON r.id = rh.id
        WHERE r.parent_role_id IS NOT NULL
      )
      SELECT count(*) as count
      FROM role_permissions rp
      JOIN permissions p ON rp.permission_id = p.id
      JOIN role_hierarchy rh ON rp.role_id = rh.id
      WHERE p.resource = ? AND p.action = ?
    `);

    const result = stmt.get(userId, resource, action) as { count: number };
    const allowed = result.count > 0;

    this.accessCache.set(cacheKey, allowed);
    return allowed;
  }
}

export const rbacService = new RBACService();
