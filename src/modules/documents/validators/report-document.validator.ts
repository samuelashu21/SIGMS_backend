
import { z } from 'zod';

export const reportDocumentReferenceSchema = z.object({
  reportType: z.enum([
    'REPORT_CARD',
    'TRANSCRIPT',
    'ATTENDANCE_REPORT',
    'EXAMINATION_REPORT'
  ]),
  reportId: z.string().uuid()
});
