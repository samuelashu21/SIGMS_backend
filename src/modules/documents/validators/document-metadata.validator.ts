
import { z } from 'zod';

const metadataValueSchema = z.union([
  z.string().max(500),
  z.number().finite(),
  z.boolean(),
  z.null()
]);

export const updateDocumentMetadataSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),

  description: z.string().trim().max(1000).nullable().optional(),

  metadata: z.record(
    z.string().trim().min(1).max(80),
    metadataValueSchema
  ).optional()
}).refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one metadata field is required.' }
);

export const documentMetadataQuerySchema = z.object({
  category: z.enum([
    'STUDENT',
    'ADMISSION',
    'TEACHER',
    'REPORT'
  ]),

  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});
