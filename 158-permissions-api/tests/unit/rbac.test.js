"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rbacService_1 = require("../../src/services/rbacService");
const db_1 = require("../../src/db");
const db_2 = __importDefault(require("../../src/db"));
describe('RBAC Service Unit Tests', () => {
    beforeAll(() => {
        (0, db_1.initDb)();
    });
    beforeEach(() => {
        try {
            db_2.default.exec('DELETE FROM user_roles');
            db_2.default.exec('DELETE FROM role_permissions');
            db_2.default.exec('DELETE FROM roles');
            db_2.default.exec('DELETE FROM permissions');
            db_2.default.exec('DELETE FROM users');
            rbacService_1.rbacService.invalidateCache();
        }
        catch (e) {
            console.error('Error clearing DB', e);
        }
    });
    it('should correctly handle role hierarchy', () => {
        const user = rbacService_1.rbacService.createUser('bob', 'pwd');
        const viewer = rbacService_1.rbacService.createRole('Viewer');
        const editor = rbacService_1.rbacService.createRole('Editor', 'desc', viewer.id);
        const admin = rbacService_1.rbacService.createRole('Admin', 'desc', editor.id);
        const read = rbacService_1.rbacService.createPermission('doc', 'read');
        const write = rbacService_1.rbacService.createPermission('doc', 'write');
        const remove = rbacService_1.rbacService.createPermission('doc', 'remove');
        rbacService_1.rbacService.assignPermissionToRole(viewer.id, read.id);
        rbacService_1.rbacService.assignPermissionToRole(editor.id, write.id);
        rbacService_1.rbacService.assignPermissionToRole(admin.id, remove.id);
        rbacService_1.rbacService.assignRoleToUser(user.id, admin.id);
        // Admin should have all 3
        expect(rbacService_1.rbacService.checkAccess(user.id, 'doc', 'read')).toBe(true);
        expect(rbacService_1.rbacService.checkAccess(user.id, 'doc', 'write')).toBe(true);
        expect(rbacService_1.rbacService.checkAccess(user.id, 'doc', 'remove')).toBe(true);
    });
});
