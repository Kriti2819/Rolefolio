import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((email) => email.toLowerCase());

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
        message: 'Password must be no more than 72 bytes',
      }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(1, 'Password is required')
      .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
        message: 'Password must be no more than 72 bytes',
      }),
  })
  .strict();
