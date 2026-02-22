import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clean up
  await prisma.incidentUpdate.deleteMany()
  await prisma.incident.deleteMany()
  await prisma.componentHistory.deleteMany()
  await prisma.component.deleteMany()
  await prisma.subscriber.deleteMany()

  // Create Components
  const components = await Promise.all([
    prisma.component.create({
      data: {
        name: 'API',
        description: 'Core API services',
        status: 'OPERATIONAL',
        group: 'Backend',
      },
    }),
    prisma.component.create({
      data: {
        name: 'Dashboard',
        description: 'Web dashboard interface',
        status: 'OPERATIONAL',
        group: 'Frontend',
      },
    }),
    prisma.component.create({
      data: {
        name: 'Database',
        description: 'Primary database cluster',
        status: 'OPERATIONAL',
        group: 'Backend',
      },
    }),
  ])

  // Create 90 days of history for each component
  const today = new Date()
  for (const component of components) {
    for (let i = 0; i < 90; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)

      // Randomly make some days DEGRADED (rarely)
      const status = Math.random() > 0.98 ? 'DEGRADED' : 'OPERATIONAL'

      await prisma.componentHistory.create({
        data: {
          componentId: component.id,
          date: date,
          status: status,
        },
      })
    }
  }

  // Create a past incident
  const pastIncident = await prisma.incident.create({
    data: {
      title: 'API Latency Spike',
      status: 'RESOLVED',
      createdAt: new Date(new Date().setDate(today.getDate() - 10)),
      resolvedAt: new Date(new Date().setDate(today.getDate() - 10)),
    },
  })

  await prisma.incidentUpdate.create({
    data: {
      incidentId: pastIncident.id,
      message: 'Investigating reports of high latency.',
      status: 'INVESTIGATING',
      createdAt: new Date(new Date().setDate(today.getDate() - 10)),
    },
  })

  await prisma.incidentUpdate.create({
    data: {
      incidentId: pastIncident.id,
      message: 'Issue identified as database index missing.',
      status: 'IDENTIFIED',
      createdAt: new Date(new Date().setDate(today.getDate() - 10)),
    },
  })

   await prisma.incidentUpdate.create({
    data: {
      incidentId: pastIncident.id,
      message: 'Fix applied, monitoring performance.',
      status: 'MONITORING',
      createdAt: new Date(new Date().setDate(today.getDate() - 10)),
    },
  })

   await prisma.incidentUpdate.create({
    data: {
      incidentId: pastIncident.id,
      message: 'System stable.',
      status: 'RESOLVED',
      createdAt: new Date(new Date().setDate(today.getDate() - 10)),
    },
  })

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
