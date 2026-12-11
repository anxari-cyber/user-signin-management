import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const email = 'admin@institute.com';
const password = 'Admin@123';

async function main() {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  const passwordHash = await bcrypt.hash(password, 12);
  if (!existing) {
    await prisma.user.create({
      data: { name: 'Institute Administrator', email: normalizedEmail, passwordHash, role: 'ADMIN', isActive: true },
    });
    console.log('Created missing demo admin account.');
    return;
  }

  const passwordMatches = await bcrypt.compare(password, existing.passwordHash);
  if (!passwordMatches || !existing.isActive || existing.role !== 'ADMIN') {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name: 'Institute Administrator', passwordHash, role: 'ADMIN', isActive: true },
    });
    console.log('Repaired demo admin credentials and active status.');
    return;
  }
  console.log('Demo admin is ready.');
}

main().finally(() => prisma.$disconnect());
