'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// Trip Actions
export async function createTrip(formData: FormData) {
  const name = formData.get('name') as string;
  const startDate = new Date(formData.get('startDate') as string);
  const endDate = new Date(formData.get('endDate') as string);
  const budget = parseFloat(formData.get('budget') as string) || 0;

  if (!name || isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    throw new Error('Invalid trip data');
  }

  await prisma.trip.create({
    data: {
      name,
      startDate,
      endDate,
      budget,
    },
  });

  revalidatePath('/');
  redirect('/');
}

export async function deleteTrip(id: number) {
  await prisma.trip.delete({ where: { id } });
  revalidatePath('/');
}

// Activity Actions
export async function addActivity(formData: FormData) {
  const tripId = parseInt(formData.get('tripId') as string);
  const name = formData.get('name') as string;
  const date = new Date(formData.get('date') as string);
  const time = formData.get('time') as string;
  const location = formData.get('location') as string;
  const notes = formData.get('notes') as string;

  if (!tripId || !name || isNaN(date.getTime())) {
     throw new Error('Invalid activity data');
  }

  await prisma.activity.create({
    data: {
      tripId,
      name,
      date,
      time,
      location,
      notes,
    },
  });

  revalidatePath(`/trips/${tripId}`);
}

export async function deleteActivity(id: number, tripId: number) {
  await prisma.activity.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}`);
}

// Accommodation Actions
export async function addAccommodation(formData: FormData) {
  const tripId = parseInt(formData.get('tripId') as string);
  const name = formData.get('name') as string;
  const address = formData.get('address') as string;
  const checkIn = new Date(formData.get('checkIn') as string);
  const checkOut = new Date(formData.get('checkOut') as string);
  const notes = formData.get('notes') as string;

   if (!tripId || !name || isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
     throw new Error('Invalid accommodation data');
  }

  await prisma.accommodation.create({
    data: {
      tripId,
      name,
      address,
      checkIn,
      checkOut,
      notes,
    },
  });

  revalidatePath(`/trips/${tripId}`);
}

export async function deleteAccommodation(id: number, tripId: number) {
  await prisma.accommodation.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}`);
}

// Budget Actions
export async function addBudgetItem(formData: FormData) {
  const tripId = parseInt(formData.get('tripId') as string);
  const description = formData.get('description') as string;
  const amount = parseFloat(formData.get('amount') as string);
  const category = formData.get('category') as string;

  if (!tripId || !description || isNaN(amount)) {
      throw new Error('Invalid budget data');
  }

  await prisma.budgetItem.create({
    data: {
      tripId,
      description,
      amount,
      category,
    },
  });

  revalidatePath(`/trips/${tripId}`);
}

export async function deleteBudgetItem(id: number, tripId: number) {
  await prisma.budgetItem.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}`);
}

// Packing Actions
export async function addPackingItem(formData: FormData) {
  const tripId = parseInt(formData.get('tripId') as string);
  const name = formData.get('name') as string;

  if (!tripId || !name) {
      throw new Error('Invalid packing item');
  }

  await prisma.packingItem.create({
    data: {
      tripId,
      name,
    },
  });

  revalidatePath(`/trips/${tripId}`);
}

export async function togglePackingItem(id: number, isChecked: boolean, tripId: number) {
  await prisma.packingItem.update({
    where: { id },
    data: { isChecked },
  });
  revalidatePath(`/trips/${tripId}`);
}

export async function deletePackingItem(id: number, tripId: number) {
  await prisma.packingItem.delete({ where: { id } });
  revalidatePath(`/trips/${tripId}`);
}
