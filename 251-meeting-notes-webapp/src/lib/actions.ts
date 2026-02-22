'use server';

import { prisma } from './db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { redirect } from 'next/navigation';

const meetingSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.string().min(1, 'Date is required'),
});

export async function createMeeting(formData: FormData) {
  const data = {
    title: formData.get('title'),
    date: formData.get('date'),
  };

  const result = meetingSchema.safeParse(data);

  if (!result.success) {
    throw new Error('Invalid form data');
  }

  const meeting = await prisma.meeting.create({
    data: {
      title: result.data.title,
      date: new Date(result.data.date),
    },
  });

  revalidatePath('/');
  redirect(`/meetings/${meeting.id}`);
}

export async function addAgendaItem(meetingId: number, content: string) {
  if (!content.trim()) return;

  await prisma.agendaItem.create({
    data: {
      content,
      meetingId,
    },
  });

  revalidatePath(`/meetings/${meetingId}`);
}

export async function addNote(meetingId: number, content: string) {
  if (!content.trim()) return;

  await prisma.note.create({
    data: {
      content,
      meetingId,
    },
  });

  revalidatePath(`/meetings/${meetingId}`);
}

export async function addActionItem(meetingId: number, formData: FormData) {
  const task = formData.get('task') as string;
  const owner = formData.get('owner') as string | null;
  const dueDate = formData.get('dueDate') as string | null;

  if (!task) return;

  await prisma.actionItem.create({
    data: {
      task,
      owner: owner || undefined,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      meetingId,
    },
  });

  revalidatePath(`/meetings/${meetingId}`);
}

export async function toggleActionItem(id: number, status: boolean) {
  const item = await prisma.actionItem.update({
    where: { id },
    data: { status },
  });

  revalidatePath(`/meetings/${item.meetingId}`);
}

export async function deleteMeeting(id: number) {
  await prisma.meeting.delete({ where: { id } });
  revalidatePath('/');
}
