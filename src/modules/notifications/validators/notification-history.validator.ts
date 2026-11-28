
import { z } from 'zod';

export const notificationHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  category: z.enum([
    'GENERAL',
    'ACADEMIC',
    'ATTENDANCE',
    'EXAMINATION',
    'MARKS',
    'RESULTS',
    'REPORT',
    'ADMISSION',
    'ENROLLMENT',
    'TIMETABLE',
    'ANNOUNCEMENT',
    'SYSTEM'
  ]).optional(),

  readStatus: z.enum(['READ', 'UNREAD']).optional(),

  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional()
}).superRefine((data, context) => {
  if (data.fromDate && data.toDate && data.fromDate > data.toDate) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['fromDate'],
      message: 'The start date cannot be after the end date.'
    });
  }
});
