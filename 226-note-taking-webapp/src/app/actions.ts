'use server'

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createNote() {
  const note = await prisma.note.create({
    data: {
      title: 'Untitled Note',
      content: '',
    },
  });
  revalidatePath('/');
  redirect(`/notes/${note.id}`);
}

export async function updateNote(
  id: string,
  data: {
    title?: string;
    content?: string;
    isPinned?: boolean;
    notebookId?: string | null;
    tags?: string[];
  }
) {
  const { tags, ...rest } = data;

  if (tags) {
    await prisma.note.update({
      where: { id },
      data: {
        ...rest,
        tags: {
          set: [],
          connectOrCreate: tags.map((t) => ({
            where: { name: t },
            create: { name: t },
          })),
        },
      },
    });
  } else {
    await prisma.note.update({
      where: { id },
      data: rest,
    });
  }
  revalidatePath('/');
  revalidatePath(`/notes/${id}`);
}

export async function deleteNote(id: string) {
  await prisma.note.delete({
    where: { id },
  });
  revalidatePath('/');
}

export async function createNotebook(name: string) {
  try {
    const notebook = await prisma.notebook.create({
      data: { name },
    });
    revalidatePath('/');
    return notebook;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function deleteNotebook(id: string) {
    await prisma.note.updateMany({
        where: { notebookId: id },
        data: { notebookId: null }
    });
    await prisma.notebook.delete({
        where: { id }
    });
    revalidatePath('/');
}

export async function searchNotes(query: string) {
  const notes = await prisma.note.findMany({
    where: {
      OR: [
        { title: { contains: query } },
        { content: { contains: query } },
      ],
    },
    orderBy: { updatedAt: 'desc' },
  });
  return notes;
}

export async function togglePin(id: string, isPinned: boolean) {
    await prisma.note.update({
        where: { id },
        data: { isPinned }
    });
    revalidatePath('/');
}
