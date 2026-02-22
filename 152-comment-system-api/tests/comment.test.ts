import request from 'supertest';
import app from '../src/app';

let token: string;

beforeEach(async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      username: 'commenter_' + Math.random().toString(36).substring(7),
      password: 'password123',
    });
  token = res.body.data.token;
});

describe('Comment API', () => {
  it('should create a comment', async () => {
    const res = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'This is a test comment',
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body.data.content).toBe('This is a test comment');
  });

  it('should get comments', async () => {
    await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Another comment',
      });

    const res = await request(app).get('/api/comments');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should create a reply', async () => {
    const parent = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Parent comment',
      });
    const parentId = parent.body.data.id;

    const reply = await request(app)
      .post('/api/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Reply comment',
        parent_id: parentId,
      });

    expect(reply.statusCode).toEqual(201);
    expect(reply.body.data.parent_id).toEqual(parentId);
  });
});
