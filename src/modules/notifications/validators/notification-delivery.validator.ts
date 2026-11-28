
import { z } from 'zod';

export const notificationDeliveryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['PENDING', 'SENT', 'FAILED']).optional(),
  channel: z.enum(['IN_APP', 'EMAIL']).optional()
});

export const updateDeliveryStatusSchema = z.object({
  status: z.enum(['SENT', 'FAILED']),
  failureReason: z.string().trim().max(2000).optional()
}).superRefine((data, context) => {
  if (data.status === 'FAILED' && !data.failureReason) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['failureReason'],
      message: 'A failure reason is required.'
    });
  }
});
