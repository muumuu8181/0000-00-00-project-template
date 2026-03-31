import request from 'supertest';
import app from '../src/app';

let token: string;
let commentId: number;

beforeEach(async () => {
  const userRes = await request(app).post('/api/auth/register').send({
    username: 'voter_' + Math.random().toString(36).substring(7),
    password: 'password123',
  });
  token = userRes.body.data.token;

  const commentRes = await request(app)
    .post('/api/comments')
    .set('Authorization', `Bearer ${token}`)
    .send({ content: 'Vote me' });
  commentId = commentRes.body.data.id;
});

describe('Interaction API', () => {
  it('should upvote a comment', async () => {
    const res = await request(app)
      .post(`/api/comments/${commentId}/vote`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: 1 });
    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toBe('Vote recorded');
  });

  it('should remove vote if same value sent', async () => {
    await request(app)
      .post(`/api/comments/${commentId}/vote`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: 1 }); // Ensure voted

    const res = await request(app)
      .post(`/api/comments/${commentId}/vote`)
      .set('Authorization', `Bearer ${token}`)
      .send({ value: 1 });
    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toBe('Vote removed');
  });

  it('should report a comment', async () => {
    const res = await request(app)
      .post(`/api/comments/${commentId}/report`)
      .set('Authorization', `Bearer ${token}`)
      .send({ reason: 'Spam' });
    expect(res.statusCode).toEqual(201);
    expect(res.body.message).toBe('Report submitted');
  });
});
