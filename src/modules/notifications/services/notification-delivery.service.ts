
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

export interface DeliveryQuery {
  page: number;
  limit: number;
  status?: 'PENDING' | 'SENT' | 'FAILED';
  channel?: 'IN_APP' | 'EMAIL';
}

export const updateNotificationDeliveryStatus = async (
  schoolId: string,
  deliveryId: string,
  status: 'SENT' | 'FAILED',
  failureReason?: string
) => {
  const delivery = await prisma.notificationDelivery.findFirst({
    where: {
      id: deliveryId,
      schoolId
    }
  });

  if (!delivery) {
    throw new AppError('Notification delivery record not found.', 404);
  }

  if (delivery.status === 'SENT') {
    throw new AppError(
      'A successfully delivered notification cannot be changed.',
      409
    );
  }

  return prisma.notificationDelivery.update({
    where: {
      id: deliveryId
    },
    data: {
      status,
      attempts: {
        increment: 1
      },
      lastAttemptAt: new Date(),
      deliveredAt: status === 'SENT' ? new Date() : null,
      failureReason: status === 'FAILED'
        ? failureReason
        : null
    }
  });
};

export const getNotificationDeliveryStatus = async (
  schoolId: string,
  notificationId: string
) => {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      schoolId
    },
    select: {
      id: true,
      title: true,
      deliveries: {
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  return notification;
};

export const getNotificationDeliveryHistory = async (
  schoolId: string,
  filters: DeliveryQuery
) => {
  const where = {
    schoolId,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.channel ? { channel: filters.channel } : {})
  };

  const skip = (filters.page - 1) * filters.limit;

  const [deliveries, total] = await prisma.$transaction([
    prisma.notificationDelivery.findMany({
      where,
      include: {
        notification: {
          select: {
            id: true,
            recipientId: true,
            title: true,
            category: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: filters.limit
    }),
    prisma.notificationDelivery.count({ where })
  ]);

  return {
    deliveries,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
};
