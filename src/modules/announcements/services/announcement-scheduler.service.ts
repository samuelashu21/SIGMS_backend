
import { prisma } from '../../../database/index.js';

export const publishDueAnnouncements = async (
  systemActorId: string
) => {
  const now = new Date();

  const [schoolItems, classItems, teacherItems] = await Promise.all([
    prisma.schoolAnnouncement.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { lte: now },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
      },
      select: { id: true, schoolId: true }
    }),

    prisma.classAnnouncement.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { lte: now },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
      },
      select: { id: true, schoolId: true }
    }),

    prisma.teacherAnnouncement.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { lte: now },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
      },
      select: { id: true, schoolId: true }
    })
  ]);

  const { publishAnnouncement } = await import(
    './announcement-publication.service.js'
  );

  const results = await Promise.allSettled([
    ...schoolItems.map((item) =>
      publishAnnouncement(
        item.schoolId,
        item.id,
        'SCHOOL',
        systemActorId
      )
    ),
    ...classItems.map((item) =>
      publishAnnouncement(
        item.schoolId,
        item.id,
        'CLASS',
        systemActorId
      )
    ),
    ...teacherItems.map((item) =>
      publishAnnouncement(
        item.schoolId,
        item.id,
        'TEACHER',
        systemActorId
      )
    )
  ]);

  return {
    processed: results.length,
    published: results.filter(
      (result) => result.status === 'fulfilled'
    ).length,
    failed: results.filter(
      (result) => result.status === 'rejected'
    ).length
  };
};
