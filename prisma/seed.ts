import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const accounts: { name: string; email: string; role: UserRole; password: string; designation?: string; subjects?: string }[] = [
  { name: 'Institute Administrator', email: 'admin@institute.com', role: 'ADMIN', password: 'Admin@123' },
  { name: 'QA Administrator', email: 'qa-97b8939b@example.test', role: 'ADMIN', password: 'Qa-97b8939b-pass1' },
  { name: 'Ayesha Khan', email: 'ayesha@institute.com', role: 'TEACHER', password: 'Teacher@123', designation: 'Teacher', subjects: 'Mathematics' },
  { name: 'Bilal Ahmed', email: 'bilal@institute.com', role: 'TEACHER', password: 'Teacher@123', designation: 'Teacher', subjects: 'Science' },
  { name: 'Sana Malik', email: 'sana@institute.com', role: 'ACCOUNTANT', password: 'Accountant@123', designation: 'Accountant' },
  { name: 'Hassan Raza', email: 'hassan@institute.com', role: 'STUDENT', password: 'Student@123' },
];

async function main() {
  let staffIndex = 1;
  for (const account of accounts) {
    const email = account.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(account.password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      update: email === 'admin@institute.com' ? { passwordHash, isActive: true } : {},
      create: { name: account.name, email, passwordHash, role: account.role, isActive: true },
    });
    if (account.designation) {
      const employeeNo = `EMP-${String(staffIndex++).padStart(4, '0')}`;
      await prisma.staff.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id, employeeNo, designation: account.designation, subjects: account.subjects } });
    }
  }
  console.log('Demo accounts seeded.');
}
main().finally(() => prisma.$disconnect());
