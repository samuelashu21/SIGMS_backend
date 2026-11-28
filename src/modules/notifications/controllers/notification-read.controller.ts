
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  markNotificationReadSchema,
  markAllNotificationsReadSchema
} from '../validators/notification-read.validator.js';

import {
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  getUnreadNotificationCount
} from '../services/notification-read.service.js';

export const markNotificationAsReadController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = markNotificationReadSchema.safeParse(req.params);

    if (!parsed.success) {
      throw new AppError('Invalid notification ID.', 400);
    }

    const data = await markNotificationAsRead(
      schoolId,
      userId,
      parsed.data.notificationId
    );

    res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      data
    });
  }
);

export const markNotificationAsUnreadController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = markNotificationReadSchema.safeParse(req.params);

    if (!parsed.success) {
      throw new AppError('Invalid notification ID.', 400);
    }

    const data = await markNotificationAsUnread(
      schoolId,
      userId,
      parsed.data.notificationId
    );

    res.status(200).json({
      success: true,
      message: 'Notification marked as unread.',
      data
    });
  }
);

export const markAllNotificationsAsReadController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = markAllNotificationsReadSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      throw new AppError('Invalid notification filters.', 400);
    }

    const data = await markAllNotificationsAsRead(
      schoolId,
      userId,
      parsed.data.category
    );

    res.status(200).json({
      success: true,
      message: 'Notifications marked as read.',
      data
    });
  }
);

export const getUnreadNotificationCountController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const data = await getUnreadNotificationCount(schoolId, userId);

    res.status(200).json({
      success: true,
      data
    });
  }
);
