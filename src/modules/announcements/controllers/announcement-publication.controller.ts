
import type { Request, Response } from 'express';
import { AnnouncementSourceType } from '../../../generated/prisma/client.js';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  announcementPublicationSchema,
  announcementPublicationActionSchema
} from '../validators/announcement-publication.validator.js';

import {
  scheduleAnnouncement,
  publishAnnouncement,
  cancelScheduledAnnouncement,
  archiveAnnouncement,
  getAnnouncementPublicationHistory
} from '../services/announcement-publication.service.js';

// ============================================================
// HELPERS
// ============================================================

const getAnnouncementId = (
  value: string | string[] | undefined
): string | undefined => {
  return typeof value === 'string' ? value : undefined;
};

const isAnnouncementSourceType = (
  value: unknown
): value is AnnouncementSourceType => {
  return (
    typeof value === 'string' &&
    Object.values(AnnouncementSourceType).includes(
      value as AnnouncementSourceType
    )
  );
};

// ============================================================
// GET PUBLICATION CONTEXT
// ============================================================

const getContext = (req: Request) => {
  const schoolId = req.tenant?.schoolId;
  const actorId = req.auth?.sub;

  const announcementId = getAnnouncementId(
    req.params.announcementId
  );

  if (!schoolId || !actorId || !announcementId) {
    throw new AppError(
      'Required publication context is missing.',
      400
    );
  }

  return {
    schoolId,
    actorId,
    announcementId
  };
};

// ============================================================
// SCHEDULE ANNOUNCEMENT
// ============================================================

export const scheduleAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const context = getContext(req);

    const parsed = announcementPublicationSchema.safeParse(
      req.body
    );

    if (!parsed.success || !parsed.data.scheduledAt) {
      throw new AppError(
        'A valid future publication date is required.',
        400
      );
    }

    const data = await scheduleAnnouncement(
      context.schoolId,
      context.announcementId,
      parsed.data.sourceType,
      context.actorId,
      parsed.data.scheduledAt,
      parsed.data.remarks
    );

    res.status(200).json({
      success: true,
      message: 'Announcement scheduled.',
      data
    });
  }
);

// ============================================================
// PUBLISH ANNOUNCEMENT
// ============================================================

export const publishAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const context = getContext(req);

    const parsed = announcementPublicationActionSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw new AppError(
        'Invalid publication request.',
        400
      );
    }

    const data = await publishAnnouncement(
      context.schoolId,
      context.announcementId,
      parsed.data.sourceType,
      context.actorId,
      parsed.data.remarks
    );

    res.status(200).json({
      success: true,
      message: 'Announcement published.',
      data
    });
  }
);

// ============================================================
// CANCEL SCHEDULED ANNOUNCEMENT
// ============================================================

export const cancelScheduledAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const context = getContext(req);

    const parsed = announcementPublicationActionSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw new AppError(
        'Invalid cancellation request.',
        400
      );
    }

    const data = await cancelScheduledAnnouncement(
      context.schoolId,
      context.announcementId,
      parsed.data.sourceType,
      context.actorId,
      parsed.data.remarks
    );

    res.status(200).json({
      success: true,
      message: 'Scheduled publication cancelled.',
      data
    });
  }
);

// ============================================================
// ARCHIVE ANNOUNCEMENT
// ============================================================

export const archiveAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const context = getContext(req);

    const parsed = announcementPublicationActionSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw new AppError(
        'Invalid archive request.',
        400
      );
    }

    const data = await archiveAnnouncement(
      context.schoolId,
      context.announcementId,
      parsed.data.sourceType,
      context.actorId,
      parsed.data.remarks
    );

    res.status(200).json({
      success: true,
      message: 'Announcement archived.',
      data
    });
  }
);

// ============================================================
// GET ANNOUNCEMENT PUBLICATION HISTORY
// ============================================================

export const getAnnouncementPublicationHistoryController = asyncHandler(
  async (req: Request, res: Response) => {
    const context = getContext(req);

    const sourceType = req.query.sourceType;

    if (!isAnnouncementSourceType(sourceType)) {
      throw new AppError(
        'Invalid announcement source type.',
        400
      );
    }

    const data = await getAnnouncementPublicationHistory(
      context.schoolId,
      context.announcementId,
      sourceType
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);
