
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  notificationHistoryQuerySchema
} from '../validators/notification-history.validator.js';

import {
  getUserNotificationHistory,
  getNotificationHistoryDetail
} from '../services/notification-history.service.js';

/**
 * Safely extracts a route parameter as a string.
 */
const getRouteParam = (
  value: string | string[] | undefined
): string | undefined => {
  if (typeof value === 'string') {
    return value.trim() || undefined;
  }

  if (Array.isArray(value)) {
    const param = value[0]?.trim();
    return param || undefined;
  }

  return undefined;
};

/**
 * GET /notifications/history
 *
 * Get authenticated user's notification history.
 */
export const getNotificationHistoryController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError(
        'Authentication or school context is missing.',
        401
      );
    }

    const parsed = notificationHistoryQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(
        'Invalid notification history filters.',
        400
      );
    }

    const data = await getUserNotificationHistory(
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

/**
 * GET /notifications/history/:notificationId
 *
 * Get details of a specific notification.
 */
export const getNotificationHistoryDetailController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    const notificationId = getRouteParam(
      req.params.notificationId
    );

    if (!schoolId || !userId || !notificationId) {
      throw new AppError(
        'Required notification context is missing.',
        400
      );
    }

    const data = await getNotificationHistoryDetail(
      schoolId,
      userId,
      notificationId
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);
