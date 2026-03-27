'use server';

import { db } from './db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

interface Challenge {
  id: number;
  name: string;
  description: string;
  duration: number;
}

interface Habit {
  id: number;
  challenge_id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
}

export async function getChallenges() {
  return db.prepare('SELECT * FROM challenges').all() as Challenge[];
}

export async function getChallengeDetails(id: number) {
  const challenge = db.prepare('SELECT * FROM challenges WHERE id = ?').get(id) as Challenge | undefined;
  if (!challenge) return null;

  const habit = db.prepare('SELECT * FROM habits WHERE challenge_id = ?').get(id) as Habit | undefined;
  const participants = db.prepare('SELECT COUNT(*) as count FROM participants WHERE challenge_id = ?').get(id) as { count: number };

  return { ...challenge, habit, participantCount: participants.count };
}

export async function joinChallenge(challengeId: number, userName: string) {
  // Check if user exists, if not create
  let user = db.prepare('SELECT * FROM users WHERE name = ?').get(userName) as User | undefined;

  if (!user) {
    const res = db.prepare('INSERT INTO users (name) VALUES (?)').run(userName);
    user = { id: Number(res.lastInsertRowid), name: userName };
  }

  // Check if already joined
  const existing = db.prepare('SELECT * FROM participants WHERE user_id = ? AND challenge_id = ?').get(user.id, challengeId);

  if (!existing) {
    db.prepare('INSERT INTO participants (user_id, challenge_id) VALUES (?, ?)').run(user.id, challengeId);
  }

  (await cookies()).set('userId', String(user.id));
  revalidatePath(`/challenges/${challengeId}`);
  return { userId: user.id };
}

export async function logHabit(userId: number, habitId: number) {
  // Check if already logged for today (simplified: check if logged within last 12 hours or just today)

  const todayLog = db.prepare(`
    SELECT * FROM logs
    WHERE user_id = ? AND habit_id = ? AND date(completed_at) = date('now')
  `).get(userId, habitId);

  if (todayLog) {
    return { success: false, message: 'Already logged today' };
  }

  db.prepare('INSERT INTO logs (user_id, habit_id) VALUES (?, ?)').run(userId, habitId);

  // Revalidate relevant paths
  const habit = db.prepare('SELECT challenge_id FROM habits WHERE id = ?').get(habitId) as { challenge_id: number };
  revalidatePath(`/challenges/${habit.challenge_id}`);

  return { success: true };
}

export async function getTeamProgress(challengeId: number) {
  // Get recent logs for this challenge
  const logs = db.prepare(`
    SELECT logs.id, users.name as user_name, habits.name as habit_name, logs.completed_at
    FROM logs
    JOIN users ON logs.user_id = users.id
    JOIN habits ON logs.habit_id = habits.id
    WHERE habits.challenge_id = ?
    ORDER BY logs.completed_at DESC
    LIMIT 20
  `).all(challengeId) as { id: number, user_name: string, habit_name: string, completed_at: string }[];

  return logs;
}

export async function getUserProgress(userId: number, challengeId: number) {
    const res = db.prepare(`
        SELECT COUNT(*) as count
        FROM logs
        JOIN habits ON logs.habit_id = habits.id
        WHERE logs.user_id = ? AND habits.challenge_id = ?
    `).get(userId, challengeId) as { count: number };

    return res.count;
}

export async function checkParticipation(userId: number, challengeId: number) {
  const existing = db.prepare('SELECT 1 FROM participants WHERE user_id = ? AND challenge_id = ?').get(userId, challengeId);
  return !!existing;
}
