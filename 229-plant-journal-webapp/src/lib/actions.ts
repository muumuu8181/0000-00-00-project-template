'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import db from './db';
import { Plant, Log } from './types';

export async function getPlants(): Promise<Plant[]> {
  const stmt = db.prepare('SELECT * FROM plants ORDER BY created_at DESC');
  return stmt.all() as Plant[];
}

export async function getPlant(id: number): Promise<{ plant: Plant; logs: Log[] } | null> {
  const plantStmt = db.prepare('SELECT * FROM plants WHERE id = ?');
  const plant = plantStmt.get(id) as Plant | undefined;

  if (!plant) {
    return null;
  }

  const logsStmt = db.prepare('SELECT * FROM logs WHERE plant_id = ? ORDER BY created_at DESC');
  const logs = logsStmt.all(id) as Log[];

  return { plant, logs };
}

export async function addPlant(formData: FormData) {
  const name = formData.get('name') as string;
  const species = formData.get('species') as string;
  const watering = parseInt(formData.get('watering') as string) || 7;
  const fertilizing = parseInt(formData.get('fertilizing') as string) || 30;

  if (!name) {
    throw new Error('Name is required');
  }

  const stmt = db.prepare(`
    INSERT INTO plants (name, species, watering_frequency, fertilizing_frequency)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(name, species, watering, fertilizing);

  revalidatePath('/');
  redirect('/');
}

export async function deletePlant(id: number) {
  const stmt = db.prepare('DELETE FROM plants WHERE id = ?');
  stmt.run(id);
  revalidatePath('/');
  redirect('/');
}

export async function addLog(plantId: number, formData: FormData) {
  const type = formData.get('type') as string;
  const note = formData.get('note') as string;
  const photoUrl = formData.get('photo_url') as string;

  if (!type) {
    throw new Error('Type is required');
  }

  const stmt = db.prepare(`
    INSERT INTO logs (plant_id, type, note, photo_url)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(plantId, type, note, photoUrl);

  revalidatePath(`/plants/${plantId}`);
}
