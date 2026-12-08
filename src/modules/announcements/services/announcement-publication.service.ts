
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

type SourceType = 'SCHOOL' | 'CLASS' | 'TEACHER';

const getAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  if (sourceType === 'SCHOOL') {
    return prisma.schoolAnnouncement.findFirst({
      where: { id: announcementId, schoolId }
    });
  }

  if (sourceType === 'CLASS') {
    return prisma.classAnnouncement.findFirst({
      where: { id: announcementId, schoolId }
    });
  }

  return prisma.teacherAnnouncement.findFirst({
    where: { id: announcementId, schoolId }
  });
};

export const scheduleAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  actorId: string,
  scheduledAt: Date,
  remarks?: string
) => {
  if (scheduledAt <= new Date()) {
    throw new AppError('Scheduled time must be in the future.', 400);
  }

  return prisma.$transaction(async (tx) => {
    const announcement = await getAnnouncement(
      schoolId,
      announcementId,
      sourceType
    );

    if (!announcement || announcement.status !== 'DRAFT') {
      throw new AppError(
        'Only draft announcements can be scheduled.',
        409
      );
    }

    const updateData = {
      status: 'SCHEDULED' as const,
      scheduledAt
    };

    if (sourceType === 'SCHOOL') {
      await tx.schoolAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else if (sourceType === 'CLASS') {
      await tx.classAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else {
      await tx.teacherAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    }

    await tx.announcementPublicationHistory.create({
      data: {
        schoolId,
        announcementId,
        sourceType,
        action: 'SCHEDULED',
        previousStatus: 'DRAFT',
        newStatus: 'SCHEDULED',
        performedById: actorId,
        scheduledAt,
        remarks
      }
    });

    return { announcementId, status: 'SCHEDULED', scheduledAt };
  });
};

export const publishAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  actorId: string,
  remarks?: string
) => {
  return prisma.$transaction(async (tx) => {
    const announcement = await getAnnouncement(
      schoolId,
      announcementId,
      sourceType
    );

    if (!announcement) {
      throw new AppError('Announcement not found.', 404);
    }

    if (
      announcement.status !== 'DRAFT' &&
      announcement.status !== 'SCHEDULED'
    ) {
      throw new AppError(
        'Only draft or scheduled announcements can be published.',
        409
      );
    }

    if (
      announcement.expiresAt &&
      announcement.expiresAt <= new Date()
    ) {
      throw new AppError('Announcement has expired.', 409);
    }

    if (
      announcement.status === 'SCHEDULED' &&
      announcement.scheduledAt &&
      announcement.scheduledAt > new Date()
    ) {
      throw new AppError(
        'The scheduled publication time has not arrived.',
        409
      );
    }

    const previousStatus = announcement.status;

    const updateData = {
      status: 'PUBLISHED' as const,
      publishedAt: new Date(),
      scheduledAt: null,
      publishedById: actorId
    };

    if (sourceType === 'SCHOOL') {
      await tx.schoolAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else if (sourceType === 'CLASS') {
      await tx.classAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else {
      await tx.teacherAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    }

    await tx.announcementPublicationHistory.create({
      data: {
        schoolId,
        announcementId,
        sourceType,
        action: 'PUBLISHED',
        previousStatus,
        newStatus: 'PUBLISHED',
        performedById: actorId,
        remarks
      }
    });

    return { announcementId, status: 'PUBLISHED' };
  });
};

export const cancelScheduledAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  actorId: string,
  remarks?: string
) => {
  return prisma.$transaction(async (tx) => {
    const announcement = await getAnnouncement(
      schoolId,
      announcementId,
      sourceType
    );

    if (!announcement || announcement.status !== 'SCHEDULED') {
      throw new AppError('Scheduled announcement not found.', 404);
    }

    if (sourceType === 'SCHOOL') {
      await tx.schoolAnnouncement.update({
        where: { id: announcementId },
        data: { status: 'DRAFT', scheduledAt: null }
      });
    } else if (sourceType === 'CLASS') {
      await tx.classAnnouncement.update({
        where: { id: announcementId },
        data: { status: 'DRAFT', scheduledAt: null }
      });
    } else {
      await tx.teacherAnnouncement.update({
        where: { id: announcementId },
        data: { status: 'DRAFT', scheduledAt: null }
      });
    }

    await tx.announcementPublicationHistory.create({
      data: {
        schoolId,
        announcementId,
        sourceType,
        action: 'SCHEDULE_CANCELLED',
        previousStatus: 'SCHEDULED',
        newStatus: 'DRAFT',
        performedById: actorId,
        remarks
      }
    });

    return { announcementId, status: 'DRAFT' };
  });
};

export const archiveAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  actorId: string,
  remarks?: string
) => {
  return prisma.$transaction(async (tx) => {
    const announcement = await getAnnouncement(
      schoolId,
      announcementId,
      sourceType
    );

    if (
      !announcement ||
      !['PUBLISHED', 'SCHEDULED'].includes(announcement.status)
    ) {
      throw new AppError(
        'Only published or scheduled announcements can be archived.',
        409
      );
    }

    const previousStatus = announcement.status;

    const updateData = {
      status: 'ARCHIVED' as const,
      scheduledAt: null,
      archivedAt: new Date(),
      archivedById: actorId
    };

    if (sourceType === 'SCHOOL') {
      await tx.schoolAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else if (sourceType === 'CLASS') {
      await tx.classAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    } else {
      await tx.teacherAnnouncement.update({
        where: { id: announcementId },
        data: updateData
      });
    }

    await tx.announcementPublicationHistory.create({
      data: {
        schoolId,
        announcementId,
        sourceType,
        action: 'ARCHIVED',
        previousStatus,
        newStatus: 'ARCHIVED',
        performedById: actorId,
        remarks
      }
    });

    return { announcementId, status: 'ARCHIVED' };
  });
};

export const getAnnouncementPublicationHistory = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  const announcement = await getAnnouncement(
    schoolId,
    announcementId,
    sourceType
  );

  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  return prisma.announcementPublicationHistory.findMany({
    where: {
      schoolId,
      announcementId,
      sourceType
    },
    include: {
      performedBy: {
        select: {
          id: true,
          username: true
        }
      }
    },
    orderBy: { performedAt: 'desc' }
  });
};
