
import { z } from 'zod';

export const announcementPublicationSchema = z.object({
  sourceType: z.enum(['SCHOOL', 'CLASS', 'TEACHER']),
  scheduledAt: z.coerce.date().optional(),
  remarks: z.string().trim().max(3000).optional()
}).superRefine((data, context) => {
  if (data.scheduledAt && data.scheduledAt <= new Date()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['scheduledAt'],
      message: 'Scheduled publication must be in the future.'
    });
  }
});

export const announcementPublicationActionSchema = z.object({
  sourceType: z.enum(['SCHOOL', 'CLASS', 'TEACHER']),
  remarks: z.string().trim().max(3000).optional()
});
