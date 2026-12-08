
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  createSchoolAnnouncementSchema,
  updateSchoolAnnouncementSchema,
  schoolAnnouncementQuerySchema
} from '../validators/school-announcement.validator.js';

import {
  createSchoolAnnouncement,
  getSchoolAnnouncements,
  getSchoolAnnouncementById,
  updateSchoolAnnouncement,
  publishSchoolAnnouncement,
  archiveSchoolAnnouncement
} from '../services/school-announcement.service.js';

// Safely extract a single route parameter.
const getAnnouncementId = (
  value: string | string[] | undefined
): string | undefined => {
  return typeof value === 'string' ? value : undefined;
};

// ============================================================
// CREATE SCHOOL ANNOUNCEMENT
// ============================================================

export const createSchoolAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError(
        'Authentication or school context is missing.',
        401
      );
    }

    const parsed = createSchoolAnnouncementSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid announcement data.', 400);
    }

    const data = await createSchoolAnnouncement(
      schoolId,
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: 'Announcement created.',
      data
    });
  }
);

// ============================================================
// GET SCHOOL ANNOUNCEMENTS
// ============================================================

export const getSchoolAnnouncementsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    if (!schoolId) {
      throw new AppError('School context is missing.', 400);
    }

    const parsed = schoolAnnouncementQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError('Invalid announcement filters.', 400);
    }

    const data = await getSchoolAnnouncements(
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
// GET SCHOOL ANNOUNCEMENT BY ID
// ============================================================

export const getSchoolAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !announcementId) {
      throw new AppError('Required context is missing.', 400);
    }

    const data = await getSchoolAnnouncementById(
      schoolId,
      announcementId
    );

    res.status(200).json({
      success: true,
      data
    });
  }
);

// ============================================================
// UPDATE SCHOOL ANNOUNCEMENT
// ============================================================

export const updateSchoolAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !announcementId) {
      throw new AppError('Required context is missing.', 400);
    }

    const parsed = updateSchoolAnnouncementSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid announcement update.', 400);
    }

    const data = await updateSchoolAnnouncement(
      schoolId,
      announcementId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: 'Announcement updated.',
      data
    });
  }
);

// ============================================================
// PUBLISH SCHOOL ANNOUNCEMENT
// ============================================================

export const publishSchoolAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !userId || !announcementId) {
      throw new AppError('Required context is missing.', 400);
    }

    const data = await publishSchoolAnnouncement(
      schoolId,
      announcementId,
      userId
    );

    res.status(200).json({
      success: true,
      message: 'Announcement published.',
      data
    });
  }
);

// ============================================================
// ARCHIVE SCHOOL ANNOUNCEMENT
// ============================================================

export const archiveSchoolAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const announcementId = getAnnouncementId(
      req.params.announcementId
    );

    if (!schoolId || !announcementId) {
      throw new AppError('Required context is missing.', 400);
    }

    const data = await archiveSchoolAnnouncement(
      schoolId,
      announcementId
    );

    res.status(200).json({
      success: true,
      message: 'Announcement archived.',
      data
    });
  }
);
