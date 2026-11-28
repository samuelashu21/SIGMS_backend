
import { z } from 'zod';

const categoryPreferenceSchema = z.object({
  inApp: z.boolean().optional(),
  email: z.boolean().optional()
});

export const updateNotificationPreferenceSchema = z.object({
  inAppEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  categoryPreferences: z.record(
    z.enum([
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
    ]),
    categoryPreferenceSchema
  ).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one preference must be provided.' }
);
