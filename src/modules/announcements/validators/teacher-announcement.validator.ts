
import { z } from 'zod';

export const createTeacherAnnouncementSchema = z.object({
  sectionId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  content: z.string().trim().min(1).max(20000),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
    .default('NORMAL'),
  expiresAt: z.coerce.date().optional()
});

export const teacherAnnouncementQuerySchema = z.object({
  sectionId: z.string().uuid().optional(),
  academicYearId: z.string().uuid().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});
