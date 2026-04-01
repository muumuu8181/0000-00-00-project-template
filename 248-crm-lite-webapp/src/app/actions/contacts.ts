'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createContact(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const company = formData.get('company') as string;

  if (!name || !email) {
    throw new Error('Name and Email are required');
  }

  await prisma.contact.create({
    data: {
      name,
      email,
      phone,
      company,
    },
  });

  revalidatePath('/contacts');
  redirect('/contacts');
}

export async function updateContact(id: string, formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const company = formData.get('company') as string;

  if (!name || !email) {
    throw new Error('Name and Email are required');
  }

  await prisma.contact.update({
    where: { id },
    data: {
      name,
      email,
      phone,
      company,
    },
  });

  revalidatePath('/contacts');
  redirect('/contacts');
}

export async function deleteContact(id: string) {
  await prisma.contact.delete({
    where: { id },
  });
  revalidatePath('/contacts');
}
