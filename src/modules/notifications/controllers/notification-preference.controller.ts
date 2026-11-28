
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  updateNotificationPreferenceSchema
} from '../validators/notification-preference.validator.js';

import {
  getNotificationPreferences,
  updateNotificationPreferences
} from '../services/notification-preference.service.js';

export const getNotificationPreferencesController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const data = await getNotificationPreferences(schoolId, userId);

    res.status(200).json({
      success: true,
      data
    });
  }
);

export const updateNotificationPreferencesController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = updateNotificationPreferenceSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid notification preference data.', 400);
    }

    const data = await updateNotificationPreferences(
      schoolId,
      userId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: 'Notification preferences updated successfully.',
      data
    });
  }
);
