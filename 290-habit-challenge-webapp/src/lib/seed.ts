import { db } from './db';

const users = [
  { name: 'Alice' },
  { name: 'Bob' },
  { name: 'Charlie' },
];

const challenges = [
  { name: '30-Day Fitness', description: 'Complete 30 minutes of exercise daily.', duration: 30 },
  { name: 'Water Intake', description: 'Drink 2 liters of water daily.', duration: 30 },
];

const habits = [
  { challenge_id: 1, name: '30 min workout' },
  { challenge_id: 2, name: 'Drink 2L Water' },
];

try {
  // Check if already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    console.log('Seeding database...');

    for (const u of users) {
      db.prepare('INSERT INTO users (name) VALUES (?)').run(u.name);
    }

    for (const c of challenges) {
      const res = db.prepare('INSERT INTO challenges (name, description, duration) VALUES (?, ?, ?)').run(c.name, c.description, c.duration);
      // Assuming linear IDs for simplicity in this seed script
    }

    // Manually linking habits to challenges by ID (assuming 1 and 2)
    db.prepare('INSERT INTO habits (challenge_id, name) VALUES (?, ?)').run(1, '30 min workout');
    db.prepare('INSERT INTO habits (challenge_id, name) VALUES (?, ?)').run(2, 'Drink 2L Water');

    console.log('Seeding complete.');
  }
} catch (error) {
  console.error('Seeding failed:', error);
}
