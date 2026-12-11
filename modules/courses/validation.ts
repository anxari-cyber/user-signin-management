import { z } from 'zod';

export const loginSchema = z.object({ email: z.string().email().max(200), password: z.string().min(8).max(100) });
export const courseSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().max(3000).default(''),
  category: z.string().trim().min(2).max(60),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  durationValue: z.coerce.number().int().positive(),
  durationUnit: z.enum(['WEEKS', 'MONTHS']),
  fee: z.coerce.number().finite().min(0),
  thumbnailUrl: z.string().url().max(2048).optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
});
export const courseIdSchema = z.string().uuid();
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time.');
const batchFields = z.object({ courseId: z.string().uuid(), name: z.string().trim().min(2).max(120), teacherId: z.string().uuid().nullable().optional(), days: z.array(z.enum(['MON','TUE','WED','THU','FRI','SAT','SUN'])).min(1), startTime: clock, endTime: clock, startDate: z.string().date(), endDate: z.string().date(), room: z.string().max(100).default(''), capacity: z.coerce.number().int().min(1), mode: z.enum(['ONSITE','ONLINE','HYBRID']), status: z.literal('CANCELLED').nullable().optional() });
export const batchSchema = batchFields.refine(v => v.endDate > v.startDate, { path: ['endDate'], message: 'End date must be after start date.' }).refine(v => v.endTime > v.startTime, { path: ['endTime'], message: 'End time must be after start time.' });
export const batchPatchSchema = batchFields.partial().refine(v => !v.startDate || !v.endDate || v.endDate > v.startDate, { path: ['endDate'], message: 'End date must be after start date.' }).refine(v => !v.startTime || !v.endTime || v.endTime > v.startTime, { path: ['endTime'], message: 'End time must be after start time.' });
export const pageQuerySchema = z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(12), search: z.string().trim().max(120).optional(), category: z.string().trim().min(1).max(60).optional(), level: z.enum(['BEGINNER','INTERMEDIATE','ADVANCED']).optional(), status: z.enum(['ACTIVE','INACTIVE']).optional() });
export const batchQuerySchema = z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20), courseId: z.string().uuid().optional(), teacherId: z.string().uuid().optional(), status: z.enum(['UPCOMING','RUNNING','COMPLETED','CANCELLED']).optional(), mode: z.enum(['ONSITE','ONLINE','HYBRID']).optional() });
