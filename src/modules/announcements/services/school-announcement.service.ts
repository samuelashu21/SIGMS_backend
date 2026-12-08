
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

export interface CreateSchoolAnnouncementInput {
  title: string;
  content: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  audience:
    | 'WHOLE_SCHOOL'
    | 'STAFF'
    | 'TEACHERS'
    | 'STUDENTS'
    | 'PARENTS';
  expiresAt?: Date;
}

export const createSchoolAnnouncement = async (
  schoolId: string,
  createdById: string,
  input: CreateSchoolAnnouncementInput
) => {
  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new AppError('Expiration must be in the future.', 400);
  }

  return prisma.schoolAnnouncement.create({
    data: {
      schoolId,
      createdById,
      title: input.title,
      content: input.content,
      priority: input.priority,
      audience: input.audience,
      expiresAt: input.expiresAt
    }
  });
};

export const getSchoolAnnouncements = async (
  schoolId: string,
  filters: {
    page: number;
    limit: number;
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    audience?: string;
  }
) => {
  const where = {
    schoolId,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.audience
      ? { audience: filters.audience as never }
      : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [announcements, total] = await prisma.$transaction([
    prisma.schoolAnnouncement.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, username: true }
        },
        publishedBy: {
          select: { id: true, username: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: filters.limit
    }),
    prisma.schoolAnnouncement.count({ where })
  ]);

  return {
    announcements,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
};

export const getSchoolAnnouncementById = async (
  schoolId: string,
  announcementId: string
) => {
  const announcement = await prisma.schoolAnnouncement.findFirst({
    where: {
      id: announcementId,
      schoolId
    },
    include: {
      createdBy: {
        select: { id: true, username: true }
      },
      publishedBy: {
        select: { id: true, username: true }
      }
    }
  });

  if (!announcement) {
    throw new AppError('School announcement not found.', 404);
  }

  return announcement;
};

export const updateSchoolAnnouncement = async (
  schoolId: string,
  announcementId: string,
  input: Partial<CreateSchoolAnnouncementInput>
) => {
  const existing = await prisma.schoolAnnouncement.findFirst({
    where: { id: announcementId, schoolId }
  });

  if (!existing) {
    throw new AppError('School announcement not found.', 404);
  }

  if (existing.status !== 'DRAFT') {
    throw new AppError(
      'Only draft announcements can be edited.',
      409
    );
  }

  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new AppError('Expiration must be in the future.', 400);
  }

  return prisma.schoolAnnouncement.update({
    where: { id: announcementId },
    data: input
  });
};

export const publishSchoolAnnouncement = async (
  schoolId: string,
  announcementId: string,
  publishedById: string
) => {
  const announcement = await prisma.schoolAnnouncement.findFirst({
    where: {
      id: announcementId,
      schoolId
    }
  });

  if (!announcement) {
    throw new AppError('School announcement not found.', 404);
  }

  if (announcement.status !== 'DRAFT') {
    throw new AppError(
      'Only draft announcements can be published.',
      409
    );
  }

  if (announcement.expiresAt &&
      announcement.expiresAt <= new Date()) {
    throw new AppError('This announcement has expired.', 400);
  }

  return prisma.schoolAnnouncement.update({
    where: { id: announcementId },
    data: {
      status: 'PUBLISHED',
      publishedAt: new Date(),
      publishedById
    }
  });
};

export const archiveSchoolAnnouncement = async (
  schoolId: string,
  announcementId: string
) => {
  const announcement = await prisma.schoolAnnouncement.findFirst({
    where: {
      id: announcementId,
      schoolId
    }
  });

  if (!announcement) {
    throw new AppError('School announcement not found.', 404);
  }

  if (announcement.status !== 'PUBLISHED') {
    throw new AppError(
      'Only published announcements can be archived.',
      409
    );
  }

  return prisma.schoolAnnouncement.update({
    where: { id: announcementId },
    data: { status: 'ARCHIVED' }
  });
};
