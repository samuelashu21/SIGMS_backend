
import { z } from 'zod';
import { AnnouncementSourceType } from '../../../generated/prisma/client.js';

const schoolRoles = [
  'SCHOOL_ADMIN',
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'REGISTRAR',
  'TEACHER',
  'STUDENT',
  'PARENT'
] as const;

const targetSchema = z.discriminatedUnion('targetType', [
  z.object({
    targetType: z.literal('SCHOOL_ROLE'),
    targetId: z.enum(schoolRoles)
  }),
  z.object({
    targetType: z.enum([
      'GRADE',
      'SECTION',
      'STUDENT',
      'GUARDIAN'
    ]),
    targetId: z.string().uuid()
  })
]);

export const announcementTargetSchema = z.object({
  sourceType: z.nativeEnum(AnnouncementSourceType),
  targets: z.array(targetSchema).min(1).max(200)
}).superRefine((data, context) => {
  const uniqueTargets = new Set(
    data.targets.map(
      (target) => `${target.targetType}:${target.targetId}`
    )
  );

  if (uniqueTargets.size !== data.targets.length) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['targets'],
      message: 'Duplicate announcement targets are not allowed.'
    });
  }
});

export type AnnouncementTargetInput = z.infer<
  typeof announcementTargetSchema
>;
 