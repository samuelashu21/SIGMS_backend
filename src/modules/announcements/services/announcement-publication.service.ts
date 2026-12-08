
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  emitPublishedAnnouncement,
  emitUpdatedAnnouncement
} from './realtime-announcement.service.js';

import { resolveAnnouncementRecipients } from './announcement-recipient.service.js';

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
  const result = await prisma.$transaction(async (tx) => {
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

  // Retrieve the published announcement after transaction commits.
  let announcement;

  if (sourceType === 'SCHOOL') {
    announcement = await prisma.schoolAnnouncement.findFirst({
      where: { id: announcementId, schoolId }
    });
  } else if (sourceType === 'CLASS') {
    announcement = await prisma.classAnnouncement.findFirst({
      where: { id: announcementId, schoolId }
    });
  } else {
    announcement = await prisma.teacherAnnouncement.findFirst({
      where: { id: announcementId, schoolId }
    });
  }

  // Notify connected recipients about publication.
  if (announcement) {
    await emitPublishedAnnouncement(sourceType, {
      id: announcement.id,
      schoolId,
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority,
      audience: 'audience' in announcement
        ? announcement.audience
        : undefined,
      publishedAt: announcement.publishedAt,
      expiresAt: announcement.expiresAt
    });
  }

  return result;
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
  const result = await prisma.$transaction(async (tx) => {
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

  // Resolve recipients after the archive transaction commits.
  const recipients = await resolveAnnouncementRecipients(
    schoolId,
    announcementId,
    sourceType
  );

  // Retrieve the archived announcement.
  const announcement = await getAnnouncement(
    schoolId,
    announcementId,
    sourceType
  );

  // Notify connected recipients about the update.
  if (announcement && recipients.recipientIds.length > 0) {
    await emitUpdatedAnnouncement(
      schoolId,
      recipients.recipientIds,
      {
        id: announcement.id,
        title: announcement.title,
        content: announcement.content,
        status: announcement.status,
        publishedAt: announcement.publishedAt
      }
    );
  }

  return result;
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
