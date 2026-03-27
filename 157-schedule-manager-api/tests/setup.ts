import { closeDb } from '../src/db';

beforeAll(() => {
  process.env.DB_PATH = ':memory:';
});

afterAll(async () => {
  await closeDb();
});
