'use server'

import { prisma } from './db'
import { revalidatePath } from 'next/cache'

export async function getSystemStatus() {
  const components = await prisma.component.findMany({
    include: {
      history: {
        orderBy: { date: 'desc' },
        take: 90,
      },
    },
    orderBy: { name: 'asc' },
  })

  const incidents = await prisma.incident.findMany({
    where: {
      status: {
        not: 'RESOLVED',
      },
    },
    include: {
      updates: {
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const pastIncidents = await prisma.incident.findMany({
    where: {
      status: 'RESOLVED',
    },
    include: {
      updates: {
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { resolvedAt: 'desc' },
    take: 5,
  })

  return {
    components,
    activeIncidents: incidents,
    pastIncidents,
  }
}

export async function subscribe(prevState: any, formData: FormData) {
  const email = formData.get('email') as string

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { message: 'Invalid email address', success: false }
  }

  try {
    await prisma.subscriber.create({
      data: { email },
    })
    return { message: 'Subscribed successfully!', success: true }
  } catch (error) {
    return { message: 'Already subscribed or error occurred', success: false }
  }
}

export async function updateComponentStatus(componentId: string, status: string) {
  try {
    const component = await prisma.component.update({
      where: { id: componentId },
      data: { status },
    })

    // Also add to history for today if not exists, or update
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    await prisma.componentHistory.upsert({
      where: {
        componentId_date: {
          componentId,
          date: today,
        },
      },
      create: {
        componentId,
        date: today,
        status,
      },
      update: {
        status,
      },
    })

    revalidatePath('/')
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    console.error(e)
    return { success: false }
  }
}

export async function createIncident(formData: FormData) {
  const title = formData.get('title') as string
  const status = formData.get('status') as string
  const message = formData.get('message') as string

  try {
    const incident = await prisma.incident.create({
      data: {
        title,
        status,
      },
    })

    if (message) {
      await prisma.incidentUpdate.create({
        data: {
          incidentId: incident.id,
          message,
          status,
        },
      })
    }

    revalidatePath('/')
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    console.error(e)
    return { success: false }
  }
}
