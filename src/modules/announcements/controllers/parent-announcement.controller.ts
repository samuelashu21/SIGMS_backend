
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  getParentAnnouncements
} from '../services/parent-announcement.service.js';

export const getParentAnnouncementsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError(
        'Authentication or school context is missing.',
        401
      );
    }

    const data = await getParentAnnouncements(schoolId, userId);

    res.status(200).json({
      success: true,
      data
    });
  }
);
