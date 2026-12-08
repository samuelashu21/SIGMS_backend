
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

export const getParentAnnouncements = async (
  schoolId: string,
  userId: string
) => {
  // 1. Find active guardian profile
  const guardian = await prisma.guardianProfile.findFirst({
    where: {
      schoolId,
      userId,
      isActive: true
    },
    select: {
      id: true
    }
  });

  if (!guardian) {
    throw new AppError('Active guardian profile not found.', 403);
  }

  // 2. Get verified student-guardian relationships
  const relationships =
    await prisma.studentGuardianRelationship.findMany({
      where: {
        schoolId,
        guardianId: guardian.id,
        status: 'VERIFIED',
        permission: {
          is: {
            canViewAnnouncements: true
          }
        }
      },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            academicEnrollments: {
              where: {
                schoolId,
                status: 'ACTIVE'
              },
              select: {
                sectionId: true,
                academicYearId: true
              }
            }
          }
        }
      }
    });

  // 3. Extract student IDs
  const studentIds = [
    ...new Set(
      relationships.map(
        (relationship) => relationship.student.id
      )
    )
  ];

  // 4. Extract section IDs and remove null values
  const sectionIds = [
    ...new Set(
      relationships.flatMap((relationship) =>
        relationship.student.academicEnrollments
          .map((enrollment) => enrollment.sectionId)
          .filter((id): id is string => id !== null)
      )
    )
  ];

  // 5. Extract academic year IDs and remove null values
  const currentYearIds = [
    ...new Set(
      relationships.flatMap((relationship) =>
        relationship.student.academicEnrollments
          .map((enrollment) => enrollment.academicYearId)
          .filter((id): id is string => id !== null)
      )
    )
  ];

  // 6. Current date for expiration filtering
  const now = new Date();

  // 7. Fetch announcements in parallel
  const [
    schoolAnnouncements,
    classAnnouncements,
    teacherAnnouncements
  ] = await Promise.all([
    // School announcements
    prisma.schoolAnnouncement.findMany({
      where: {
        schoolId,
        status: 'PUBLISHED',
        audience: {
          in: ['WHOLE_SCHOOL', 'PARENTS']
        },
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } }
        ]
      },
      orderBy: {
        publishedAt: 'desc'
      }
    }),

    // Class announcements
    sectionIds.length > 0 && currentYearIds.length > 0
      ? prisma.classAnnouncement.findMany({
          where: {
            schoolId,
            sectionId: {
              in: sectionIds
            },
            academicYearId: {
              in: currentYearIds
            },
            status: 'PUBLISHED',
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: now } }
            ]
          },
          include: {
            section: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            publishedAt: 'desc'
          }
        })
      : Promise.resolve([]),

    // Teacher announcements
    sectionIds.length > 0 && currentYearIds.length > 0
      ? prisma.teacherAnnouncement.findMany({
          where: {
            schoolId,
            sectionId: {
              in: sectionIds
            },
            academicYearId: {
              in: currentYearIds
            },
            status: 'PUBLISHED',
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: now } }
            ]
          },
          include: {
            section: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            publishedAt: 'desc'
          }
        })
      : Promise.resolve([])
  ]);

  // 8. Return parent announcement data
  return {
    children: relationships.map((relationship) => ({
      studentId: relationship.student.id,
      fullName: relationship.student.fullName
    })),

    schoolAnnouncements,

    classAnnouncements,

    teacherAnnouncements
  };
};
