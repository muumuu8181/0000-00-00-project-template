import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const contact1 = await prisma.contact.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      company: 'TechCorp',
      phone: '123-456-7890',
      deals: {
        create: [
          {
            title: 'Cloud Migration',
            value: 50000,
            status: 'QUALIFIED',
            activities: {
              create: [
                {
                  type: 'CALL',
                  description: 'Initial discovery call',
                  date: new Date(),
                },
              ],
            },
          },
        ],
      },
    },
  });

  const contact2 = await prisma.contact.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      name: 'Bob Smith',
      email: 'bob@example.com',
      company: 'InnovateInc',
      deals: {
        create: [
          {
            title: 'Security Audit',
            value: 15000,
            status: 'NEW',
          },
        ],
      },
    },
  });

  console.log({ contact1, contact2 });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
