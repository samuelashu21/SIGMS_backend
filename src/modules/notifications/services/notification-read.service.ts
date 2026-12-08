
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  emitNotificationRead
} from './realtime-notification.service.js';

export const markNotificationAsRead = async (
  schoolId: string,
  userId: string,
  notificationId: string
) => {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      schoolId,
      recipientId: userId
    },
    select: {
      id: true,
      readAt: true,
      expiresAt: true
    }
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (
    notification.expiresAt &&
    notification.expiresAt <= new Date()
  ) {
    throw new AppError('This notification has expired.', 410);
  }

  if (notification.readAt) {
    return notification;
  }

  const updatedNotification = await prisma.notification.update({
    where: {
      id: notificationId
    },
    data: {
      readAt: new Date()
    }
  });

  // Emit the read event only after the database update succeeds.
  emitNotificationRead(
    schoolId,
    userId,
    notificationId,
    updatedNotification.readAt
  );

  return updatedNotification;
};

export const markAllNotificationsAsRead = async (
  schoolId: string,
  userId: string,
  category?: string
) => {
  const now = new Date();

  const result = await prisma.notification.updateMany({
    where: {
      schoolId,
      recipientId: userId,
      readAt: null,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: now } }
      ],
      ...(category ? { category: category as never } : {})
    },
    data: {
      readAt: now
    }
  });

  return {
    updatedCount: result.count,
    readAt: now
  };
};

export const getUnreadNotificationCount = async (
  schoolId: string,
  userId: string
) => {
  const count = await prisma.notification.count({
    where: {
      schoolId,
      recipientId: userId,
      readAt: null,
      OR: [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ]
    }
  });

  return { unreadCount: count };
};

export const markNotificationAsUnread = async (
  schoolId: string,
  userId: string,
  notificationId: string
) => {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      schoolId,
      recipientId: userId
    },
    select: {
      id: true,
      expiresAt: true
    }
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (
    notification.expiresAt &&
    notification.expiresAt <= new Date()
  ) {
    throw new AppError('This notification has expired.', 410);
  }

  return prisma.notification.update({
    where: {
      id: notificationId
    },
    data: {
      readAt: null
    }
  });
};
