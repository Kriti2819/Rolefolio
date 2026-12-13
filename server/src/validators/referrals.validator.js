import { z } from 'zod';

export const createReferralSchema = z.object({
  contactName: z.string().trim().min(1).max(120),
  contact: z.string().trim()
    .transform((value) => value || null)
    .nullable()
    .optional(),
  nextFollowUpDate: z.iso.date()
    .transform((date) => new Date(`${date}T00:00:00.000Z`))
    .nullable()
    .optional(),
}).strict();

export const updateReferralSchema = createReferralSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });
