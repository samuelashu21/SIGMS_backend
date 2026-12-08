
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

interface CreateTeacherAnnouncementInput {
  sectionId: string;
  academicYearId: string;
  title: string;
  content: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  expiresAt?: Date;
}

const getAssignedTeacher = async (
  schoolId: string,
  userId: string,
  sectionId: string,
  academicYearId: string
) => {
  const teacher = await prisma.teacherProfile.findFirst({
    where: {
      schoolId,
      userId,
      isActive: true
    }
  });

  if (!teacher) {
    throw new AppError('Active teacher profile not found.', 403);
  }

  const assignment = await prisma.teacherClassAssignment.findFirst({
    where: {
      schoolId,
      teacherId: teacher.id,
      sectionId,
      academicYearId,
      isActive: true
    }
  });

  if (!assignment) {
    throw new AppError(
      'You are not assigned to this class for the selected academic year.',
      403
    );
  }

  return teacher;
};

export const createTeacherAnnouncement = async (
  schoolId: string,
  userId: string,
  input: CreateTeacherAnnouncementInput
) => {
  const teacher = await getAssignedTeacher(
    schoolId,
    userId,
    input.sectionId,
    input.academicYearId
  );

  const section = await prisma.section.findFirst({
    where: {
      id: input.sectionId,
      schoolId,
      academicYearId: input.academicYearId
    }
  });

  if (!section) {
    throw new AppError('Assigned section was not found.', 404);
  }

  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw new AppError('Expiration must be in the future.', 400);
  }

  return prisma.teacherAnnouncement.create({
    data: {
      schoolId,
      teacherId: teacher.id,
      sectionId: input.sectionId,
      academicYearId: input.academicYearId,
      title: input.title,
      content: input.content,
      priority: input.priority,
      expiresAt: input.expiresAt,
      createdById: userId
    },
    include: {
      teacher: {
        select: {
          id: true,
          firstName: true,
          lastName: true
        }
      },
      section: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
};

export const getMyTeacherAnnouncements = async (
  schoolId: string,
  userId: string,
  filters: {
    sectionId?: string;
    academicYearId?: string;
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    page: number;
    limit: number;
  }
) => {
  const teacher = await prisma.teacherProfile.findFirst({
    where: {
      schoolId,
      userId,
      isActive: true
    }
  });

  if (!teacher) {
    throw new AppError('Active teacher profile not found.', 403);
  }

  const where = {
    schoolId,
    teacherId: teacher.id,
    ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
    ...(filters.academicYearId
      ? { academicYearId: filters.academicYearId }
      : {}),
    ...(filters.status ? { status: filters.status } : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [announcements, total] = await prisma.$transaction([
    prisma.teacherAnnouncement.findMany({
      where,
      include: {
        section: {
          select: {
            id: true,
            name: true
          }
        },
        academicYear: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: filters.limit
    }),

    prisma.teacherAnnouncement.count({ where })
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
