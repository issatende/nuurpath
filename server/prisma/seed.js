const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs'); // or your chosen hashing library
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin@123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@nuurpath.com' },
    update: {},
    create: {
      email: 'admin@nuurpath.com',
      password: hashedPassword,
      role: 'ADMIN', // Ensure this matches your schema enum or string
    },
  });
}

main()
  .then(() => console.log('Admin user created'))
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
