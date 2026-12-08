
import type { Request, Response } from 'express';
import { AnnouncementSourceType } from '../../../generated/prisma/client.js';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  announcementTargetSchema
} from '../validators/announcement-target.validator.js';

import {
  setAnnouncementTargets,
  getAnnouncementTargets
} from '../services/announcement-target.service.js';

// ============================================================
// HELPERS
// ============================================================

const getAnnouncementId = (
  value: string | string[] | undefined
): string | undefined => {
  return typeof value === 'string' ? value : undefined;
};

// ============================================================
// VALIDATE ANNOUNCEMENT SOURCE TYPE
// ============================================================

const isAnnouncementSourceType = (
  value: string
): value is AnnouncementSourceType => {
  return Object.values(AnnouncementSourceType).includes(
    value as AnnouncementSourceType
  );
};

// ============================================================
// SET ANNOUNCEMENT TARGETS
// ============================================================

export const setAnnouncementTargetsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !announcementId) {
      throw new AppError(
        'Required announcement context is missing.',
        400
      );
    }

    const parsed = announcementTargetSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        'Invalid announcement targeting data.',
        400
      );
    }

    const data = await setAnnouncementTargets(
      schoolId,
      announcementId,
      parsed.data.sourceType,
      parsed.data.targets
    );

    res.status(200).json({
      success: true,
      message: 'Announcement targets updated.',
      data
    });
  }
);

// ============================================================
// GET ANNOUNCEMENT TARGETS
// ============================================================

export const getAnnouncementTargetsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    const sourceType = req.query.sourceType;

    if (!schoolId || !announcementId) {
      throw new AppError(
        'Required announcement context is missing.',
        400
      );
    }

    // Validate and narrow sourceType.
    if (
      typeof sourceType !== 'string' ||
      !isAnnouncementSourceType(sourceType)
    ) {
      throw new AppError(
        'Invalid announcement source type.',
        400
      );
    }

    const data = await getAnnouncementTargets(
      schoolId,
      announcementId,
      sourceType
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);
