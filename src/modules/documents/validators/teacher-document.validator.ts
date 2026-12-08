
import { z } from 'zod';

export const createTeacherDocumentSchema = z.object({
  teacherId: z.string().uuid(),

  documentType: z.enum([
    'ACADEMIC_CERTIFICATE',
    'PROFESSIONAL_CERTIFICATE',
    'CURRICULUM_VITAE',
    'EMPLOYMENT_DOCUMENT',
    'TRAINING_CERTIFICATE',
    'PROFESSIONAL_LICENSE',
    'OTHER'
  ]),

  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).optional()
});
