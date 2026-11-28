
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  userNotificationQuerySchema,
  notificationIdSchema
} from '../validators/user-notification.validator.js';

import {
  getMyNotifications,
  getMyNotificationById
} from '../services/user-notification.service.js';

export const getMyNotificationsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = userNotificationQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError('Invalid notification query parameters.', 400);
    }

    const data = await getMyNotifications(
      schoolId,
      userId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);

export const getMyNotificationController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = notificationIdSchema.safeParse(req.params);

    if (!parsed.success) {
      throw new AppError('Invalid notification ID.', 400);
    }

    const data = await getMyNotificationById(
      schoolId,
      userId,
      parsed.data.notificationId
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);
