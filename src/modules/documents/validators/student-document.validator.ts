
import { z } from 'zod';

export const createStudentDocumentSchema = z.object({
  studentId: z.string().uuid(),
  documentType: z.enum([
    'BIRTH_CERTIFICATE',
    'IDENTIFICATION',
    'PREVIOUS_SCHOOL_RECORD',
    'TRANSFER_CERTIFICATE',
    'ACADEMIC_DOCUMENT',
    'OTHER'
  ]),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).optional()
});

export const studentDocumentQuerySchema = z.object({
  studentId: z.string().uuid().optional(),
  documentType: z.enum([
    'BIRTH_CERTIFICATE',
    'IDENTIFICATION',
    'PREVIOUS_SCHOOL_RECORD',
    'TRANSFER_CERTIFICATE',
    'ACADEMIC_DOCUMENT',
    'OTHER'
  ]).optional(),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'DELETED']).default('ACTIVE'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});

export const updateStudentDocumentSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  documentType: z.enum([
    'BIRTH_CERTIFICATE',
    'IDENTIFICATION',
    'PREVIOUS_SCHOOL_RECORD',
    'TRANSFER_CERTIFICATE',
    'ACADEMIC_DOCUMENT',
    'OTHER'
  ]).optional()
}).refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field must be provided.' }
);
