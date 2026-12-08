
import type { Prisma } from '../../../generated/prisma/client.js';

import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import type {
  CreateNotificationInput
} from '../types/notification.types.js';

import {
  getDefaultNotificationPriority
} from '../constants/notification-categories.js';

import { emitNewNotification } from
  './realtime-notification.service.js';

const validateRecipient = async (
  tx: Prisma.TransactionClient,
  schoolId: string,
  recipientId: string
) => {
  const membership = await tx.userSchoolMembership.findFirst({
    where: {
      schoolId,
      userId: recipientId,
      isActive: true,
      user: {
        isActive: true,
        deletedAt: null
      }
    }
  });

  if (!membership) {
    throw new AppError(
      'Notification recipient is not an active member of this school.',
      400
    );
  }
};

export const createNotification = async (
  schoolId: string,
  input: CreateNotificationInput
) => {
  const notification = await prisma.$transaction(async (tx) => {
    await validateRecipient(tx, schoolId, input.recipientId);

    if (input.actorId) {
      await validateRecipient(tx, schoolId, input.actorId);
    }

    const notification = await tx.notification.create({
      data: {
        schoolId,
        recipientId: input.recipientId,
        actorId: input.actorId,
        category: input.category,
        priority:
          input.priority ??
          getDefaultNotificationPriority(input.category),
        title: input.title,
        message: input.message,
        actionUrl: input.actionUrl,
        metadata: input.metadata as
          | Prisma.InputJsonObject
          | undefined,
        expiresAt: input.expiresAt,
        deliveries: {
          create: {
            schoolId,
            channel: 'IN_APP',
            status: 'PENDING'
          }
        }
      },
      include: {
        deliveries: true
      }
    });

    return notification;
  });

  // Emit only after the database transaction commits.
  emitNewNotification(notification);

  return notification;
};

export const createBulkNotifications = async (
  schoolId: string,
  recipientIds: string[],
  input: Omit<CreateNotificationInput, 'recipientId'>
) => {
  const uniqueRecipientIds = [...new Set(recipientIds)];

  const notifications = await prisma.$transaction(async (tx) => {
    const memberships = await tx.userSchoolMembership.findMany({
      where: {
        schoolId,
        userId: { in: uniqueRecipientIds },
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

    const validRecipientIds = new Set(
      memberships.map((membership) => membership.userId)
    );

    if (validRecipientIds.size !== uniqueRecipientIds.length) {
      throw new AppError(
        'One or more recipients are not active members of this school.',
        400
      );
    }

    const notifications = await Promise.all(
      uniqueRecipientIds.map((recipientId) =>
        tx.notification.create({
          data: {
            schoolId,
            recipientId,
            actorId: input.actorId,
            category: input.category,
            priority:
              input.priority ??
              getDefaultNotificationPriority(input.category),
            title: input.title,
            message: input.message,
            actionUrl: input.actionUrl,
            metadata: input.metadata as
              | Prisma.InputJsonObject
              | undefined,
            expiresAt: input.expiresAt,
            deliveries: {
              create: {
                schoolId,
                channel: 'IN_APP',
                status: 'PENDING'
              }
            }
          }
        })
      )
    );

    return notifications;
  });

  // Emit each notification only after the bulk transaction commits.
  for (const notification of notifications) {
    emitNewNotification(notification);
  }

  return notifications;
};
