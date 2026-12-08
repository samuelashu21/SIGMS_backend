
import { emitToUser } from './socket-emitter.service.js';

import { SOCKET_EVENTS } from '../types/socket-events.types.js';

interface RealtimeNotificationInput {
  id: string;
  schoolId: string;
  recipientId: string;
  category: string;
  priority: string;
  title: string;
  message: string;
  actionUrl: string | null;
  metadata: unknown;
  createdAt: Date;
  expiresAt: Date | null;
  readAt: Date | null;
}

export const emitNewNotification = (
  notification: RealtimeNotificationInput
) => {
  emitToUser(
    notification.schoolId,
    notification.recipientId,
    SOCKET_EVENTS.NEW_NOTIFICATION,
    {
      id: notification.id,
      category: notification.category,
      priority: notification.priority,
      title: notification.title,
      message: notification.message,
      actionUrl: notification.actionUrl,
      metadata: notification.metadata,
      createdAt: notification.createdAt,
      expiresAt: notification.expiresAt,
      readAt: notification.readAt
    }
  );
};

export const emitNotificationRead = (
  schoolId: string,
  recipientId: string,
  notificationId: string,
  readAt: Date | null
) => {
  emitToUser(
    schoolId,
    recipientId,
    SOCKET_EVENTS.NOTIFICATION_READ,
    {
      notificationId,
      readAt
    }
  );
};
