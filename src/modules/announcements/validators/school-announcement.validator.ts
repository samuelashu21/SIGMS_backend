
import { z } from 'zod';

export const createSchoolAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(200),
  content: z.string().trim().min(1).max(20000),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
    .default('NORMAL'),
  audience: z.enum([
    'WHOLE_SCHOOL',
    'STAFF',
    'TEACHERS',
    'STUDENTS',
    'PARENTS'
  ]).default('WHOLE_SCHOOL'),
  expiresAt: z.coerce.date().optional()
});

export const updateSchoolAnnouncementSchema =
  createSchoolAnnouncementSchema.partial();

export const schoolAnnouncementQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  audience: z.enum([
    'WHOLE_SCHOOL',
    'STAFF',
    'TEACHERS',
    'STUDENTS',
    'PARENTS'
  ]).optional()
});
