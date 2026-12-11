import { z } from 'zod';
export const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(8).max(72) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(8).max(72), newPassword: z.string().min(8).max(72) }).refine((data) => data.currentPassword !== data.newPassword, { message: 'Choose a password different from your current one.', path: ['newPassword'] });
