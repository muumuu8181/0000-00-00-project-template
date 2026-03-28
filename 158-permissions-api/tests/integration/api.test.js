"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("../../src/app"));
const db_1 = require("../../src/db");
const db_2 = __importDefault(require("../../src/db"));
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
    }
    catch (e) {
        console.error('Error clearing DB', e);
    }
});
describe('RBAC API', () => {
    let token;
    let adminUser;
    beforeEach(async () => {
        // Create admin user
        const userRes = await (0, supertest_1.default)(app_1.default).post('/api/rbac/users').send({
            username: 'admin',
            password: 'password',
        });
        if (userRes.status !== 201)
            console.error('Create User Failed:', userRes.body);
        // Login
        const loginRes = await (0, supertest_1.default)(app_1.default).post('/api/auth/login').send({
            username: 'admin',
            password: 'password',
        });
        if (loginRes.status !== 200)
            console.error('Login Failed:', loginRes.body);
        token = loginRes.body.token;
        // Get user id from token
        if (token) {
            const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
            adminUser = { id: decoded.id };
        }
    });
    it('should create a role', async () => {
        const res = await (0, supertest_1.default)(app_1.default)
            .post('/api/rbac/roles')
            .set('Authorization', `Bearer ${token}`)
            .send({
            name: 'Editor',
            description: 'Can edit content',
        });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe('Editor');
    });
    it('should create a permission', async () => {
        const res = await (0, supertest_1.default)(app_1.default)
            .post('/api/rbac/permissions')
            .set('Authorization', `Bearer ${token}`)
            .send({
            resource: 'article',
            action: 'read',
        });
        expect(res.status).toBe(201);
        expect(res.body.resource).toBe('article');
    });
    it('should assign permission to role and role to user, then check access', async () => {
        // 1. Create Role
        const roleRes = await (0, supertest_1.default)(app_1.default)
            .post('/api/rbac/roles')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Viewer' });
        const roleId = roleRes.body.id;
        // 2. Create Permission
        const permRes = await (0, supertest_1.default)(app_1.default)
            .post('/api/rbac/permissions')
            .set('Authorization', `Bearer ${token}`)
            .send({ resource: 'post', action: 'read' });
        const permId = permRes.body.id;
        // 3. Assign Permission to Role
        await (0, supertest_1.default)(app_1.default)
            .post(`/api/rbac/roles/${roleId}/permissions`)
            .set('Authorization', `Bearer ${token}`)
            .send({ permissionId: permId })
            .expect(200);
        // 4. Assign Role to User
        await (0, supertest_1.default)(app_1.default)
            .post(`/api/rbac/users/${adminUser.id}/roles`)
            .set('Authorization', `Bearer ${token}`)
            .send({ roleId })
            .expect(200);
        // 5. Check Access
        const accessRes = await (0, supertest_1.default)(app_1.default)
            .get('/api/rbac/check-access')
            .set('Authorization', `Bearer ${token}`)
            .query({ userId: adminUser.id, resource: 'post', action: 'read' });
        expect(accessRes.status).toBe(200);
        expect(accessRes.body.allowed).toBe(true);
        // 6. Check Access (Negative)
        const denyRes = await (0, supertest_1.default)(app_1.default)
            .get('/api/rbac/check-access')
            .set('Authorization', `Bearer ${token}`)
            .query({ userId: adminUser.id, resource: 'post', action: 'write' });
        expect(denyRes.body.allowed).toBe(false);
    });
    it('should return 400 when creating role with invalid data', async () => {
        const res = await (0, supertest_1.default)(app_1.default)
            .post('/api/rbac/roles')
            .set('Authorization', `Bearer ${token}`)
            .send({
            // Missing name
            description: 'No name',
        });
        expect(res.status).toBe(400);
    });
    it('should return 401 when accessing protected route without token', async () => {
        const res = await (0, supertest_1.default)(app_1.default).get('/api/rbac/roles');
        expect(res.status).toBe(401);
    });
});
