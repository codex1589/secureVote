const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    let admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!admin) {
      admin = await prisma.user.create({
        data: {
          name: 'Super Admin',
          voterId: 'admin001',
          role: 'ADMIN',
          phone: '0000000000'
        }
      });
      console.log('Created new admin user:', admin.voterId);
    } else {
      console.log('Existing admin user found:', admin.voterId);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
