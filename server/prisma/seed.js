const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      name: 'Global Administrator',
      phone: '9999999999',
      voterId: 'ADMIN-001',
      role: 'ADMIN',
      password: hashedPassword
    },
  });

  console.log('Admin account created:', admin.voterId);

  const electionData = [
    { title: 'National General Election 2026', positions: ['President', 'Vice President', 'Governor'] },
    { title: 'Tech Board Election', positions: ['CEO', 'CTO', 'Lead Engineer'] },
    { title: 'City Council Vote', positions: ['Mayor', 'District Rep'] },
    { title: 'University Student Union', positions: ['President', 'Treasurer', 'Sports Secretary'] },
    { title: 'Housing Society Election', positions: ['Chairman', 'Secretary'] },
    { title: 'NGO Leadership Vote', positions: ['Board Member', 'Field Coordinator'] },
    { title: 'Music Awards 2026', positions: ['Best Artist', 'Best Group'] },
    { title: 'Sports Club CEO Vote', positions: ['President', 'Vice President'] },
    { title: 'Corporate HR Board', positions: ['Head of HR', 'Diversity Officer'] },
    { title: 'Global Ethics Committee', positions: ['Lead Investigator', 'Ethics Chair'] }
  ];

  for (const data of electionData) {
    const election = await prisma.election.create({
      data: {
        title: data.title,
        description: `This is a testing election for ${data.title}.`,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        status: 'ACTIVE',
        positions: {
          create: data.positions.map(p => ({
            title: p,
            candidates: {
              create: [
                {
                  name: `Candidate A for ${p}`,
                  party: 'Progressive Party',
                  description: 'Experienced leader with a vision.',
                  photo: 'https://i.pravatar.cc/150?u=a' + Math.random(),
                  symbol: '⭐'
                },
                {
                  name: `Candidate B for ${p}`,
                  party: 'Future Alliance',
                  description: 'Innovative and community-focused.',
                  photo: 'https://i.pravatar.cc/150?u=b' + Math.random(),
                  symbol: '🚀'
                }
              ]
            }
          }))
        }
      }
    });
    console.log(`Created Election: ${election.title} with ${data.positions.length} positions.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
