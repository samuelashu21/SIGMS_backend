
import { z } from 'zod';

export const markNotificationReadSchema = z.object({
  notificationId: z.string().uuid()
});

export const markAllNotificationsReadSchema = z.object({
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
