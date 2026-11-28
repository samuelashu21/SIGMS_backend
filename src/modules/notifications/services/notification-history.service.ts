
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

export interface NotificationHistoryFilters {
  page: number;
  limit: number;
  category?: string;
  readStatus?: 'READ' | 'UNREAD';
  fromDate?: Date;
  toDate?: Date;
}

export const getUserNotificationHistory = async (
  schoolId: string,
  userId: string,
  filters: NotificationHistoryFilters
) => {
  const where = {
    schoolId,
    recipientId: userId,

    ...(filters.category
      ? { category: filters.category as never }
      : {}),

    ...(filters.readStatus === 'READ'
      ? { readAt: { not: null } }
      : {}),

    ...(filters.readStatus === 'UNREAD'
      ? { readAt: null }
      : {}),

    ...(filters.fromDate || filters.toDate
      ? {
          createdAt: {
            ...(filters.fromDate
              ? { gte: filters.fromDate }
              : {}),
            ...(filters.toDate
              ? { lte: filters.toDate }
              : {})
          }
        }
      : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [notifications, total] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      include: {
        actor: {
          select: {
            id: true,
            username: true,
            email: true
          }
        },
        deliveries: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: filters.limit
    }),

    prisma.notification.count({ where })
  ]);

  return {
    notifications,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
};

export const getNotificationHistoryDetail = async (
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
    include: {
      actor: {
        select: {
          id: true,
          username: true,
          email: true
        }
      },
      deliveries: {
        orderBy: {
          createdAt: 'asc'
        }
      }
    }
  });

  if (!notification) {
    throw new AppError('Notification history record not found.', 404);
  }

  return notification;
};
