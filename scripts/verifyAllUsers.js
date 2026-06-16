const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.users.updateMany({
    where: { email_verified_at: null },
    data: { email_verified_at: new Date() },
  });
  console.log(`Verificados ${result.count} usuarios.`);
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
