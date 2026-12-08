
import type { Prisma } from '../../../generated/prisma/client.js';

import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

type SourceType = 'SCHOOL' | 'CLASS' | 'TEACHER';

interface AnnouncementTargetInput {
  targetType:
    | 'SCHOOL_ROLE'
    | 'GRADE'
    | 'SECTION'
    | 'STUDENT'
    | 'GUARDIAN';
  targetId: string;
}

const validateAnnouncement = async (
  tx: Prisma.TransactionClient,
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  let exists = false;

  if (sourceType === 'SCHOOL') {
    exists = !!(await tx.schoolAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId
      },
      select: { id: true }
    }));
  }

  if (sourceType === 'CLASS') {
    exists = !!(await tx.classAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId
      },
      select: { id: true }
    }));
  }

  if (sourceType === 'TEACHER') {
    exists = !!(await tx.teacherAnnouncement.findFirst({
      where: {
        id: announcementId,
        schoolId
      },
      select: { id: true }
    }));
  }

  if (!exists) {
    throw new AppError('Announcement not found in this school.', 404);
  }
};

const validateTarget = async (
  tx: Prisma.TransactionClient,
  schoolId: string,
  target: AnnouncementTargetInput
) => {
  switch (target.targetType) {
    case 'SCHOOL_ROLE': {
      const allowedRoles = [
        'SCHOOL_ADMIN',
        'PRINCIPAL',
        'VICE_PRINCIPAL',
        'REGISTRAR',
        'TEACHER',
        'STUDENT',
        'PARENT'
      ];

      if (!allowedRoles.includes(target.targetId)) {
        throw new AppError('Invalid school role target.', 400);
      }

      return;
    }

    case 'GRADE': {
      const exists = await tx.grade.findFirst({
        where: {
          id: target.targetId,
          schoolId
        },
        select: { id: true }
      });

      if (!exists) {
        throw new AppError('Target grade not found.', 404);
      }

      return;
    }

    case 'SECTION': {
      const exists = await tx.section.findFirst({
        where: {
          id: target.targetId,
          schoolId
        },
        select: { id: true }
      });

      if (!exists) {
        throw new AppError('Target section not found.', 404);
      }

      return;
    }

    case 'STUDENT': {
      const exists = await tx.student.findFirst({
        where: {
          id: target.targetId,
          schoolId
        },
        select: { id: true }
      });

      if (!exists) {
        throw new AppError('Target student not found.', 404);
      }

      return;
    }

    case 'GUARDIAN': {
      const exists = await tx.guardianProfile.findFirst({
        where: {
          id: target.targetId,
          schoolId,
          isActive: true
        },
        select: { id: true }
      });

      if (!exists) {
        throw new AppError('Target guardian not found.', 404);
      }

      return;
    }
  }
};

export const setAnnouncementTargets = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  targets: AnnouncementTargetInput[]
) => {
  return prisma.$transaction(async (tx) => {
    await validateAnnouncement(
      tx,
      schoolId,
      announcementId,
      sourceType
    );

    for (const target of targets) {
      await validateTarget(tx, schoolId, target);
    }

    await tx.announcementTarget.deleteMany({
      where: {
        schoolId,
        announcementId,
        sourceType
      }
    });

    await tx.announcementTarget.createMany({
      data: targets.map((target) => ({
        schoolId,
        announcementId,
        sourceType,
        targetType: target.targetType,
        targetId: target.targetId
      }))
    });

    return tx.announcementTarget.findMany({
      where: {
        schoolId,
        announcementId,
        sourceType
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  });
};


export const getAnnouncementTargets = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  return prisma.$transaction(async (tx) => {
    await validateAnnouncement(
      tx,
      schoolId,
      announcementId,
      sourceType
    );

    return tx.announcementTarget.findMany({
      where: {
        schoolId,
        announcementId,
        sourceType
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  });
};

