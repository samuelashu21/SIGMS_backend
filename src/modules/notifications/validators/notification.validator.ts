
import { z } from 'zod';

export const createNotificationSchema = z.object({
  recipientId: z.string().uuid(),
  actorId: z.string().uuid().optional(),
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
  ]),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
    .default('NORMAL'),
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
  actionUrl: z.string().trim().max(500).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  expiresAt: z.coerce.date().optional()
});

export const createBulkNotificationSchema = z.object({
  recipientIds: z.array(z.string().uuid()).min(1).max(500),
  category: createNotificationSchema.shape.category,
  priority: createNotificationSchema.shape.priority,
  title: createNotificationSchema.shape.title,
  message: createNotificationSchema.shape.message,
  actionUrl: createNotificationSchema.shape.actionUrl,
  metadata: createNotificationSchema.shape.metadata,
  expiresAt: createNotificationSchema.shape.expiresAt
});
