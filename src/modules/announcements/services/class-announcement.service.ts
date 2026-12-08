
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

interface CreateClassAnnouncementInput {
  sectionId: string;
  academicYearId: string;
  title: string;
  content: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  expiresAt?: Date;
}

export const createClassAnnouncement = async (
  schoolId: string,
  createdById: string,
  input: CreateClassAnnouncementInput
) => {
  const section = await prisma.section.findFirst({
    where: {
      id: input.sectionId,
      schoolId,
      academicYearId: input.academicYearId
    }
  });

  if (!section) {
    throw new AppError(
      'Section does not belong to the selected school and academic year.',
      404
    );
  }

  const academicYear = await prisma.academicYear.findFirst({
    where: {
      id: input.academicYearId,
      schoolId
    }
  });

  if (!academicYear) {
    throw new AppError('Academic year not found.', 404);
  }

  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new AppError('Expiration must be in the future.', 400);
  }

  return prisma.classAnnouncement.create({
    data: {
      schoolId,
      sectionId: input.sectionId,
      academicYearId: input.academicYearId,
      title: input.title,
      content: input.content,
      priority: input.priority,
      expiresAt: input.expiresAt,
      createdById
    }
  });
};

export const getClassAnnouncements = async (
  schoolId: string,
  filters: {
    sectionId?: string;
    academicYearId?: string;
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    page: number;
    limit: number;
  }
) => {
  const where = {
    schoolId,
    ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
    ...(filters.academicYearId
      ? { academicYearId: filters.academicYearId }
      : {}),
    ...(filters.status ? { status: filters.status } : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [announcements, total] = await prisma.$transaction([
    prisma.classAnnouncement.findMany({
      where,
      include: {
        section: {
          select: {
            id: true,
            name: true,
            gradeId: true
          }
        },
        academicYear: {
          select: {
            id: true,
            name: true
          }
        },
        createdBy: {
          select: {
            id: true,
            username: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: filters.limit
    }),
    prisma.classAnnouncement.count({ where })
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

export const getClassAnnouncementById = async (
  schoolId: string,
  announcementId: string
) => {
  const announcement = await prisma.classAnnouncement.findFirst({
    where: {
      id: announcementId,
      schoolId
    },
    include: {
      section: true,
      academicYear: true,
      createdBy: {
        select: { id: true, username: true }
      },
      publishedBy: {
        select: { id: true, username: true }
      }
    }
  });

  if (!announcement) {
    throw new AppError('Class announcement not found.', 404);
  }

  return announcement;
};
