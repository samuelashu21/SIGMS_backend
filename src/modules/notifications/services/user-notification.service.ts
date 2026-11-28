
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

export interface UserNotificationFilters {
  page: number;
  limit: number;
  category?: string;
}

export const getMyNotifications = async (
  schoolId: string,
  userId: string,
  filters: UserNotificationFilters
) => {
  const where = {
    schoolId,
    recipientId: userId,
    ...(filters.category
      ? { category: filters.category as never }
      : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [notifications, total, unreadCount] =
    await prisma.$transaction([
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
            select: {
              channel: true,
              status: true,
              deliveredAt: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: filters.limit
      }),

      prisma.notification.count({ where }),

      prisma.notification.count({
        where: {
          ...where,
          readAt: null
        }
      })
    ]);

  return {
    notifications,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    },
    unreadCount
  };
};

export const getMyNotificationById = async (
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
      deliveries: true
    }
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  return notification;
};
