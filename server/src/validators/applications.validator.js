import { z } from 'zod';

const optionalUrlSchema = z
  .url()
  .refine((url) => /^https?:\/\//i.test(url), 'Job URL must use HTTP or HTTPS')
  .nullable()
  .optional();

const optionalDateTimeSchema = z
  .iso.datetime({ offset: true })
  .transform((dateTime) => new Date(dateTime))
  .nullable()
  .optional();

export const applicationFieldsSchema = z
  .object({
    companyName: z.string().trim().min(1).max(120),
    jobTitle: z.string().trim().max(120)
  .transform((title) => title === '' ? null : title)
  .nullable()
  .optional(),
    jobUrl: optionalUrlSchema,
    jobDescription: z.string().nullable().optional(),
    status: z
      .enum([
        'SAVED',
        'APPLIED',
        'ONLINE_ASSESSMENT',
        'INTERVIEW',
        'HR_ROUND',
        'OFFER',
        'REJECTED',
        'WITHDRAWN',
        'POTENTIAL_OPPORTUNITY',
      ])
      .optional(),
    appliedAt: optionalDateTimeSchema,
    notes: z.string().nullable().optional(),
  })
  .strict();

export const createApplicationSchema = applicationFieldsSchema;

export const updateApplicationSchema = applicationFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });