import { rbacService } from '../../src/services/rbacService';
import { initDb } from '../../src/db';
import db from '../../src/db';

describe('RBAC Service Unit Tests', () => {
  beforeAll(() => {
    initDb();
  });

  beforeEach(() => {
    try {
      db.exec('DELETE FROM user_roles');
      db.exec('DELETE FROM role_permissions');
      db.exec('DELETE FROM roles');
      db.exec('DELETE FROM permissions');
      db.exec('DELETE FROM users');
      rbacService.invalidateCache();
    } catch (e) {
      console.error('Error clearing DB', e);
    }
  });

  it('should correctly handle role hierarchy', () => {
    const user = rbacService.createUser('bob', 'pwd');
    const viewer = rbacService.createRole('Viewer');
    const editor = rbacService.createRole('Editor', 'desc', viewer.id);
    const admin = rbacService.createRole('Admin', 'desc', editor.id);

    const read = rbacService.createPermission('doc', 'read');
    const write = rbacService.createPermission('doc', 'write');
    const remove = rbacService.createPermission('doc', 'remove');

    rbacService.assignPermissionToRole(viewer.id, read.id);
    rbacService.assignPermissionToRole(editor.id, write.id);
    rbacService.assignPermissionToRole(admin.id, remove.id);

    rbacService.assignRoleToUser(user.id, admin.id);

    // Admin should have all 3
    expect(rbacService.checkAccess(user.id, 'doc', 'read')).toBe(true);
    expect(rbacService.checkAccess(user.id, 'doc', 'write')).toBe(true);
    expect(rbacService.checkAccess(user.id, 'doc', 'remove')).toBe(true);
  });
});
