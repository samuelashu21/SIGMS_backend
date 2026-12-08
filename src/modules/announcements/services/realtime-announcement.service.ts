
//import type { Prisma } from '../../../generated/prisma/client.js';

import { prisma } from '../../../database/index.js';

import {
  emitToSchool,
  emitToUser
} from '../../notifications/services/socket-emitter.service.js';

import { SOCKET_EVENTS } from
  '../../notifications/types/socket-events.types.js';

import { resolveAnnouncementRecipients } from
  './announcement-recipient.service.js';

type SourceType = 'SCHOOL' | 'CLASS' | 'TEACHER';

interface PublishedAnnouncement {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  priority: string;
  audience?: string;
  publishedAt: Date | null;
  expiresAt: Date | null;
}

const getAudienceRoles = (audience?: string): string[] => {
  switch (audience) {
    case 'STAFF':
      return [
        'SCHOOL_ADMIN',
        'PRINCIPAL',
        'VICE_PRINCIPAL',
        'REGISTRAR'
      ];

    case 'TEACHERS':
      return ['TEACHER'];

    case 'STUDENTS':
      return ['STUDENT'];

    case 'PARENTS':
      return ['PARENT'];

    default:
      return [];
  }
};

const emitToAudienceRoles = async (
  schoolId: string,
  roles: string[],
  event: string,
  payload: unknown
): Promise<number> => {
  const memberships = await prisma.userSchoolMembership.findMany({
    where: {
      schoolId,
      role: {
        in: roles as never[]
      },
      isActive: true,
      user: {
        isActive: true,
        deletedAt: null
      }
    },
    select: {
      userId: true
    }
  });

  const recipientIds: string[] = [
    ...new Set(
      memberships.map((membership) => membership.userId)
    )
  ];

  for (const recipientId of recipientIds) {
    emitToUser(
      schoolId,
      recipientId,
      event,
      payload
    );
  }

  return recipientIds.length;
};

export const emitPublishedAnnouncement = async (
  sourceType: SourceType,
  announcement: PublishedAnnouncement
) => {
  const payload = {
    id: announcement.id,
    title: announcement.title,
    content: announcement.content,
    priority: announcement.priority,
    publishedAt: announcement.publishedAt,
    expiresAt: announcement.expiresAt,
    sourceType
  };

  const resolved = await resolveAnnouncementRecipients(
    announcement.schoolId,
    announcement.id,
    sourceType
  );

  // Explicit recipient targeting takes priority.
  if (resolved.hasExplicitTargets) {
    for (const recipientId of resolved.recipientIds) {
      emitToUser(
        announcement.schoolId,
        recipientId,
        SOCKET_EVENTS.NEW_ANNOUNCEMENT,
        payload
      );
    }

    return {
      deliveredTo: resolved.recipientIds.length,
      deliveryMode: 'TARGETED'
    };
  }

  // Whole-school announcements are broadcast to the school room.
  if (
    sourceType === 'SCHOOL' &&
    announcement.audience === 'WHOLE_SCHOOL'
  ) {
    emitToSchool(
      announcement.schoolId,
      SOCKET_EVENTS.NEW_ANNOUNCEMENT,
      payload
    );

    return {
      deliveredTo: 'SCHOOL_ROOM',
      deliveryMode: 'SCHOOL_BROADCAST'
    };
  }

  // Fall back to role-based delivery when no explicit targets exist.
  const audienceRoles = getAudienceRoles(announcement.audience);

  if (audienceRoles.length > 0) {
    const deliveredTo = await emitToAudienceRoles(
      announcement.schoolId,
      audienceRoles,
      SOCKET_EVENTS.NEW_ANNOUNCEMENT,
      payload
    );

    return {
      deliveredTo,
      deliveryMode: 'ROLE_TARGETED'
    };
  }

  return {
    deliveredTo: 0,
    deliveryMode: 'NO_EXPLICIT_RECIPIENTS'
  };
};

export const emitUpdatedAnnouncement = (
  schoolId: string,
  recipientIds: string[],
  announcement: {
    id: string;
    title: string;
    content: string;
    status: string;
    publishedAt: Date | null;
  }
) => {
  const payload = {
    ...announcement
  };

  for (const recipientId of recipientIds) {
    emitToUser(
      schoolId,
      recipientId,
      SOCKET_EVENTS.ANNOUNCEMENT_UPDATED,
      payload
    );
  }
};
