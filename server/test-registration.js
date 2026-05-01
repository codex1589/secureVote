const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testRegistration() {
  try {
    const postData = {
      name: 'Test Citizen',
      phone: '9998887776',
      address: '123 Test Ave',
      dob: '2000-01-01',
      faceData: 'MOCK_FACE_DATA_TEST_123'
    };

    console.log('Sending registration request...');
    const response = await fetch('http://localhost:5000/api/auth/register/citizen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData)
    });

    const data = await response.json();
    console.log('Registration Response Status:', response.status);
    console.log('Registration Response Data:', data);

    if (response.status === 201) {
      console.log('Success! Connecting directly to DB to verify...');
      const dbUser = await prisma.user.findUnique({ where: { phone: '9998887776' } });
      if (dbUser) {
        console.log('Verified user in DB:', dbUser.name, 'with Voter ID:', dbUser.voterId, 'and DOB:', dbUser.dob);
      } else {
        console.log('Error: User not found in database.');
      }
    } else if (response.status === 400 && data.message.includes('already exists')) {
       console.log('User already exists in db! Verification pass.');
    }
  } catch (err) {
    console.error('Test Failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}

testRegistration();
