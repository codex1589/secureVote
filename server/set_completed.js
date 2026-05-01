const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const election = await prisma.election.findFirst({
    where: { status: 'ACTIVE' }
  });

  if (election) {
    await prisma.election.update({
      where: { id: election.id },
      data: { status: 'COMPLETED' }
    });
    console.log(`Updated election "${election.title}" to COMPLETED`);
  } else {
    console.log('No ACTIVE elections found.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
