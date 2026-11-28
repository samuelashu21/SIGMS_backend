
import { z } from 'zod';

export const userNotificationQuerySchema = z.object({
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
  ]).optional()
});

export const notificationIdSchema = z.object({
  notificationId: z.string().uuid()
});
