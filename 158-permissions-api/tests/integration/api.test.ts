import request from 'supertest';
import app from '../../src/app';
import { initDb } from '../../src/db';
import db from '../../src/db';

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
  } catch (e) {
    console.error('Error clearing DB', e);
  }
});

describe('RBAC API', () => {
  let token: string;
  let adminUser: any;

  beforeEach(async () => {
    // Create admin user
    const userRes = await request(app).post('/api/rbac/users').send({
      username: 'admin',
      password: 'password',
    });
    if (userRes.status !== 201)
      console.error('Create User Failed:', userRes.body);

    // Login
    const loginRes = await request(app).post('/api/auth/login').send({
      username: 'admin',
      password: 'password',
    });
    if (loginRes.status !== 200) console.error('Login Failed:', loginRes.body);
    token = loginRes.body.token;

    // Get user id from token
    if (token) {
      const decoded = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString(),
      );
      adminUser = { id: decoded.id };
    }
  });

  it('should create a role', async () => {
    const res = await request(app)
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
    const res = await request(app)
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
    const roleRes = await request(app)
      .post('/api/rbac/roles')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Viewer' });
    const roleId = roleRes.body.id;

    // 2. Create Permission
    const permRes = await request(app)
      .post('/api/rbac/permissions')
      .set('Authorization', `Bearer ${token}`)
      .send({ resource: 'post', action: 'read' });
    const permId = permRes.body.id;

    // 3. Assign Permission to Role
    await request(app)
      .post(`/api/rbac/roles/${roleId}/permissions`)
      .set('Authorization', `Bearer ${token}`)
      .send({ permissionId: permId })
      .expect(200);

    // 4. Assign Role to User
    await request(app)
      .post(`/api/rbac/users/${adminUser.id}/roles`)
      .set('Authorization', `Bearer ${token}`)
      .send({ roleId })
      .expect(200);

    // 5. Check Access
    const accessRes = await request(app)
      .get('/api/rbac/check-access')
      .set('Authorization', `Bearer ${token}`)
      .query({ userId: adminUser.id, resource: 'post', action: 'read' });

    expect(accessRes.status).toBe(200);
    expect(accessRes.body.allowed).toBe(true);

    // 6. Check Access (Negative)
    const denyRes = await request(app)
      .get('/api/rbac/check-access')
      .set('Authorization', `Bearer ${token}`)
      .query({ userId: adminUser.id, resource: 'post', action: 'write' });

    expect(denyRes.body.allowed).toBe(false);
  });

  it('should return 400 when creating role with invalid data', async () => {
    const res = await request(app)
      .post('/api/rbac/roles')
      .set('Authorization', `Bearer ${token}`)
      .send({
        // Missing name
        description: 'No name',
      });
    expect(res.status).toBe(400);
  });

  it('should return 401 when accessing protected route without token', async () => {
    const res = await request(app).get('/api/rbac/roles');
    expect(res.status).toBe(401);
  });
});
