
import { prisma } from '../../../database/index.js';

type SourceType = 'SCHOOL' | 'CLASS' | 'TEACHER';

export const resolveAnnouncementRecipients = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  const targets = await prisma.announcementTarget.findMany({
    where: {
      schoolId,
      announcementId,
      sourceType
    }
  });

  // No explicit targets means the announcement's configured
  // audience rules apply.
  if (targets.length === 0) {
    return { recipientIds: [], hasExplicitTargets: false };
  }

  const recipientIds = new Set<string>();

  const addUsers = (ids: string[]) => {
    ids.forEach((id) => recipientIds.add(id));
  };

  for (const target of targets) {
    if (target.targetType === 'SCHOOL_ROLE') {
      const memberships = await prisma.userSchoolMembership.findMany({
        where: {
          schoolId,
          role: target.targetId as never,
          isActive: true,
          user: {
            isActive: true,
            deletedAt: null
          }
        },
        select: { userId: true }
      });

      addUsers(memberships.map((item) => item.userId));
      continue;
    }

    let studentIds: string[] = [];

    if (target.targetType === 'STUDENT') {
      studentIds = [target.targetId];
    }

    if (target.targetType === 'GRADE') {
      const enrollments = await prisma.academicEnrollment.findMany({
        where: {
          schoolId,
          gradeId: target.targetId,
          status: 'ACTIVE'
        },
        select: { studentId: true }
      });

      studentIds = enrollments.map((item) => item.studentId);
    }

    if (target.targetType === 'SECTION') {
      const enrollments = await prisma.academicEnrollment.findMany({
        where: {
          schoolId,
          sectionId: target.targetId,
          status: 'ACTIVE'
        },
        select: { studentId: true }
      });

      studentIds = enrollments.map((item) => item.studentId);
    }

    if (studentIds.length > 0) {
      const studentAccounts = await prisma.studentAccountLink.findMany({
        where: {
          schoolId,
          studentId: { in: studentIds },
          isActive: true
        },
        select: { userId: true }
      });

      addUsers(studentAccounts.map((item) => item.userId));

      const guardianRelationships =
        await prisma.studentGuardianRelationship.findMany({
          where: {
            schoolId,
            studentId: { in: studentIds },
            status: 'VERIFIED',
            permission: {
              is: {
                canViewAnnouncements: true
              }
            },
            guardian: {
              isActive: true,
              user: {
                isActive: true,
                deletedAt: null
              }
            }
          },
          select: {
            guardian: {
              select: { userId: true }
            }
          }
        });

      addUsers(
        guardianRelationships.map((item) => item.guardian.userId)
      );
    }

    if (target.targetType === 'GUARDIAN') {
      const guardian = await prisma.guardianProfile.findFirst({
        where: {
          id: target.targetId,
          schoolId,
          isActive: true,
          user: {
            isActive: true,
            deletedAt: null
          }
        },
        select: { userId: true }
      });

      if (guardian) {
        addUsers([guardian.userId]);
      }
    }
  }

  return {
    recipientIds: [...recipientIds],
    hasExplicitTargets: true
  };
};
