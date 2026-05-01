const { PrismaClient } = require('@prisma/client');
async function testPassword(password) {
  const url = `postgresql://postgres:${password}@localhost:5432/voter_db?schema=public`;
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: url,
      },
    },
  });
  try {
    await prisma.$connect();
    console.log(`Success with password: "${password}"`);
    await prisma.$disconnect();
    return true;
  } catch (e) {
    console.log(`Failed with password: "${password}"`);
    return false;
  }
}

async function main() {
  const passwords = ['postgres', 'admin', 'root', '1234', '123456', '', 'password'];
  for (const pwd of passwords) {
    if (await testPassword(pwd)) break;
  }
}
main();
