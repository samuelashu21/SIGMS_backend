
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  notificationDeliveryQuerySchema,
  updateDeliveryStatusSchema
} from '../validators/notification-delivery.validator.js';

import {
  getNotificationDeliveryHistory,
  getNotificationDeliveryStatus,
  updateNotificationDeliveryStatus
} from '../services/notification-delivery.service.js';

/**
 * Safely extracts a string route parameter.
 */
const getRouteParam = (
  value: string | string[] | undefined
): string | undefined => {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }

  if (Array.isArray(value) && typeof value[0] === 'string') {
    const param = value[0].trim();
    return param.length > 0 ? param : undefined;
  }

  return undefined;
};

/**
 * GET notification delivery history
 */
export const getNotificationDeliveryHistoryController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    if (!schoolId) {
      throw new AppError('School context is missing.', 400);
    }

    const parsed = notificationDeliveryQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError('Invalid delivery query parameters.', 400);
    }

    const data = await getNotificationDeliveryHistory(
      schoolId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);

/**
 * GET notification delivery status
 */
export const getNotificationDeliveryStatusController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const notificationId = getRouteParam(req.params.notificationId);

    if (!schoolId || !notificationId) {
      throw new AppError(
        'School or notification context is missing.',
        400
      );
    }

    const data = await getNotificationDeliveryStatus(
      schoolId,
      notificationId
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);

/**
 * PATCH notification delivery status
 */
export const updateNotificationDeliveryStatusController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const deliveryId = getRouteParam(req.params.deliveryId);

    if (!schoolId || !deliveryId) {
      throw new AppError(
        'School or delivery context is missing.',
        400
      );
    }

    const parsed = updateDeliveryStatusSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid delivery status data.', 400);
    }

    const data = await updateNotificationDeliveryStatus(
      schoolId,
      deliveryId,
      parsed.data.status,
      parsed.data.failureReason
    );

    res.status(200).json({
      success: true,
      message: 'Notification delivery status updated.',
      data
    });
  }
);
