'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const ItemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  url: z.string().url("Invalid URL").optional().or(z.literal('')),
  status: z.enum(['to-read', 'reading', 'done']),
  tags: z.string().optional(),
  notes: z.string().optional(),
});

export type ActionState = {
  message: string;
  errors?: Record<string, string[] | undefined>;
}

export async function addItem(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const rawData = {
    title: formData.get('title'),
    url: formData.get('url') || undefined,
    status: formData.get('status') || 'to-read',
    tags: formData.get('tags') || undefined,
    notes: formData.get('notes') || undefined,
  };

  const validation = ItemSchema.safeParse(rawData);

  if (!validation.success) {
    return {
      message: 'Invalid input',
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const { title, url, status, tags, notes } = validation.data;

  try {
    await prisma.readingItem.create({
      data: {
        title,
        url: url || null,
        status,
        tags: tags || null,
        notes: notes || null,
        completedAt: status === 'done' ? new Date() : null,
      },
    });

    revalidatePath('/');
    return { message: 'Item added successfully' };
  } catch (e) {
    return { message: 'Failed to add item' };
  }
}

export async function updateItem(id: number, formData: FormData) {
    const rawData = {
        title: formData.get('title'),
        url: formData.get('url') || undefined,
        status: formData.get('status') || 'to-read',
        tags: formData.get('tags') || undefined,
        notes: formData.get('notes') || undefined,
    };

    const validation = ItemSchema.safeParse(rawData);
    if (!validation.success) {
        return { message: 'Invalid input', errors: validation.error.flatten().fieldErrors };
    }

    const { title, url, status, tags, notes } = validation.data;

    await prisma.readingItem.update({
        where: { id },
        data: {
            title,
            url: url || null,
            status,
            tags: tags || null,
            notes: notes || null,
            completedAt: status === 'done' ? new Date() : null,
        },
    });
    revalidatePath('/');
    return { message: 'Item updated successfully' };
}

export async function updateStatus(id: number, status: string) {
  if (!['to-read', 'reading', 'done'].includes(status)) {
    throw new Error('Invalid status');
  }

  await prisma.readingItem.update({
    where: { id },
    data: {
      status,
      completedAt: status === 'done' ? new Date() : null
    },
  });

  revalidatePath('/');
}

export async function deleteItem(id: number) {
  await prisma.readingItem.delete({
    where: { id },
  });
  revalidatePath('/');
}

export async function getStats() {
    const total = await prisma.readingItem.count();
    const toRead = await prisma.readingItem.count({ where: { status: 'to-read' } });
    const reading = await prisma.readingItem.count({ where: { status: 'reading' } });
    const done = await prisma.readingItem.count({ where: { status: 'done' } });

    // Completed this week
    const now = new Date();
    // Get start of the week (Sunday or Monday, let's say Monday)
    const day = now.getDay();
    const diff = now.getDate() - day + (day == 0 ? -6 : 1); // adjust when day is sunday
    const startOfWeek = new Date(now.setDate(diff));
    startOfWeek.setHours(0, 0, 0, 0);

    const completedThisWeek = await prisma.readingItem.count({
        where: {
            status: 'done',
            completedAt: {
                gte: startOfWeek
            }
        }
    });

    return { total, toRead, reading, done, completedThisWeek };
}
