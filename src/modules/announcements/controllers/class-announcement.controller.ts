
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  createClassAnnouncementSchema,
  classAnnouncementQuerySchema
} from '../validators/class-announcement.validator.js';

import {
  createClassAnnouncement,
  getClassAnnouncements,
  getClassAnnouncementById
} from '../services/class-announcement.service.js';

// Safely extract a single route parameter.
const getAnnouncementId = (
  value: string | string[] | undefined
): string | undefined => {
  return typeof value === 'string' ? value : undefined;
};

// ============================================================
// CREATE CLASS ANNOUNCEMENT
// ============================================================

export const createClassAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError(
        'Authentication or school context is missing.',
        401
      );
    }

    const parsed = createClassAnnouncementSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid class announcement data.', 400);
    }

    const data = await createClassAnnouncement(
      schoolId,
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: 'Class announcement created.',
      data
    });
  }
);

// ============================================================
// GET CLASS ANNOUNCEMENTS
// ============================================================

export const getClassAnnouncementsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    if (!schoolId) {
      throw new AppError('School context is missing.', 400);
    }

    const parsed = classAnnouncementQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError('Invalid class announcement filters.', 400);
    }

    const data = await getClassAnnouncements(
      schoolId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);

// ============================================================
// GET CLASS ANNOUNCEMENT BY ID
// ============================================================

export const getClassAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !announcementId) {
      throw new AppError('Required context is missing.', 400);
    }

    const data = await getClassAnnouncementById(
      schoolId,
      announcementId
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);
