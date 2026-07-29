import { z } from 'zod';

export const userIdParamSchema = z.object({
  userId: z
    .string()
    .regex(/^[0-9]+$/, 'userId must be a valid integer')
    .transform(Number),
});

export const loadMoneySchema = z.object({
  amount: z
    .string()
    .nonempty('Amount is required')
    .regex(/^[0-9]+$/, 'Amount must be a positive integer in string form'),
});
