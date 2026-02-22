'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateDealStatus(id: string, status: string) {
  await prisma.deal.update({
    where: { id },
    data: { status },
  });
  revalidatePath('/deals');
}

export async function createDeal(formData: FormData) {
  const title = formData.get('title') as string;
  const value = parseFloat(formData.get('value') as string);
  const status = formData.get('status') as string || 'NEW';
  const contactId = formData.get('contactId') as string;

  if (!title || !contactId) {
    throw new Error('Title and Contact are required');
  }

  await prisma.deal.create({
    data: {
      title,
      value: isNaN(value) ? 0 : value,
      status,
      contactId,
    },
  });
  revalidatePath('/deals');
  redirect('/deals');
}

export async function deleteDeal(id: string) {
  await prisma.deal.delete({
    where: { id },
  });
  revalidatePath('/deals');
}
