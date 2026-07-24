import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  phoneNumber: z.string().optional(),
});

export const fineUserByEmailSchema = z.object({
  email: z.string('Invalid email address'),
});
