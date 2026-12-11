import { PrismaClient, UserRole, CourseLevel, DurationUnit, BatchMode } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  const people = [
    { email: 'admin@institute.com', name: 'Alex Morgan', role: UserRole.ADMIN, password: 'Admin@123' },
    { email: 'qa-58b1f09c@example.test', name: 'QA Administrator', role: UserRole.ADMIN, password: 'Qa-58b1f09c-pass1' },
    { email: 'ayesha@institute.com', name: 'Ayesha Rahman', role: UserRole.TEACHER, password: 'Teacher@123' },
    { email: 'bilal@institute.com', name: 'Bilal Ahmed', role: UserRole.TEACHER, password: 'Teacher@123' },
    { email: 'sana@institute.com', name: 'Sana Khan', role: UserRole.ACCOUNTANT, password: 'Accountant@123' },
    { email: 'hassan@institute.com', name: 'Hassan Ali', role: UserRole.STUDENT, password: 'Student@123' },
  ];
  const users = [];
  for (const person of people) {
    const passwordHash = await bcrypt.hash(person.password, 12);
    users.push(await db.user.upsert({
      where: { email: person.email },
      update: { name: person.name, role: person.role, isActive: true },
      create: { email: person.email, name: person.name, role: person.role, passwordHash },
    }));
  }

  const teacherUsers = users.filter((user) => user.role === UserRole.TEACHER);
  const staff = [];
  for (let index = 0; index < teacherUsers.length; index++) {
    const user = teacherUsers[index];
    const subjects = index === 0 ? 'Web Development, Marketing' : 'Design, English';
    staff.push(await db.staff.upsert({
      where: { userId: user.id },
      update: { employeeNo: `EMP-${String(index + 1).padStart(4, '0')}`, designation: 'Instructor', subjects, status: 'ACTIVE' },
      create: { userId: user.id, employeeNo: `EMP-${String(index + 1).padStart(4, '0')}`, designation: 'Instructor', subjects, status: 'ACTIVE' },
    }));
  }

  const courseData = [
    { code: 'CRS-0001', name: 'Web Development', category: 'IT', level: CourseLevel.BEGINNER, durationValue: 12, durationUnit: DurationUnit.WEEKS, fee: 650, description: 'Build practical front-end and back-end skills with project-based learning.' },
    { code: 'CRS-0002', name: 'Graphic Design', category: 'Design', level: CourseLevel.BEGINNER, durationValue: 10, durationUnit: DurationUnit.WEEKS, fee: 520, description: 'Learn visual communication, layout, typography, and modern design workflows.' },
    { code: 'CRS-0003', name: 'Spoken English', category: 'Language', level: CourseLevel.INTERMEDIATE, durationValue: 8, durationUnit: DurationUnit.WEEKS, fee: 320, description: 'Practice confident everyday conversation with a supportive instructor.' },
    { code: 'CRS-0004', name: 'Digital Marketing', category: 'Business', level: CourseLevel.INTERMEDIATE, durationValue: 3, durationUnit: DurationUnit.MONTHS, fee: 740, description: 'Plan campaigns, understand analytics, and grow digital audiences.' },
  ];
  const courses = [];
  for (const { code, ...data } of courseData) {
    courses.push(await db.course.upsert({
      where: { code },
      update: { ...data, status: 'ACTIVE' },
      create: { ...data, code, status: 'ACTIVE' },
    }));
  }

  const today = new Date();
  const day = (offset: number) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + offset));
  const examples = [
    { name: 'Web Development — Morning', course: 0, teacher: 0, days: ['MON', 'WED', 'FRI'], start: '09:00', end: '10:30', offset: 14, span: 90, room: 'Studio 1', capacity: 18, mode: BatchMode.ONSITE },
    { name: 'Web Development — Evening', course: 0, teacher: 1, days: ['TUE', 'THU'], start: '18:00', end: '19:30', offset: 35, span: 90, room: 'Online', capacity: 24, mode: BatchMode.ONLINE },
    { name: 'Graphic Design — Studio', course: 1, teacher: 1, days: ['MON', 'WED'], start: '14:00', end: '15:30', offset: 25, span: 75, room: 'Studio 2', capacity: 16, mode: BatchMode.HYBRID },
    { name: 'English Conversation', course: 2, teacher: 0, days: ['TUE', 'THU'], start: '11:00', end: '12:00', offset: 5, span: 56, room: 'Room 4', capacity: 20, mode: BatchMode.ONSITE },
    { name: 'Digital Marketing — Core', course: 3, teacher: 0, days: ['SAT'], start: '10:00', end: '12:00', offset: 70, span: 90, room: 'Online', capacity: 25, mode: BatchMode.ONLINE },
    { name: 'Graphic Design — Weekend', course: 1, teacher: 1, days: ['SAT'], start: '13:00', end: '15:00', offset: 90, span: 75, room: 'Studio 2', capacity: 14, mode: BatchMode.ONSITE },
  ];
  for (let index = 0; index < examples.length; index++) {
    const example = examples[index];
    const code = `BAT-${String(index + 1).padStart(4, '0')}`;
    const startDate = day(example.offset);
    const endDate = day(example.offset + example.span);
    const data = {
      courseId: courses[example.course].id,
      teacherId: staff[example.teacher].id,
      name: example.name,
      days: example.days,
      startTime: new Date(`1970-01-01T${example.start}:00.000Z`),
      endTime: new Date(`1970-01-01T${example.end}:00.000Z`),
      startDate,
      endDate,
      room: example.room,
      capacity: example.capacity,
      mode: example.mode,
      status: 'UPCOMING' as const,
    };
    await db.batch.upsert({ where: { code }, update: data, create: { ...data, code } });
  }

  await db.$executeRaw`SELECT setval('course_code_seq', COALESCE(MAX(SUBSTRING(code FROM '[0-9]+$')::int), 1), COUNT(*) > 0) FROM courses`;
  await db.$executeRaw`SELECT setval('batch_code_seq', COALESCE(MAX(SUBSTRING(code FROM '[0-9]+$')::int), 1), COUNT(*) > 0) FROM batches`;
  console.log('Seed complete: demo accounts, teacher profiles, courses and batches.');
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => db.$disconnect());
