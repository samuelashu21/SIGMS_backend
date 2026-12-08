
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  createTeacherAnnouncementSchema,
  teacherAnnouncementQuerySchema
} from '../validators/teacher-announcement.validator.js';

import {
  createTeacherAnnouncement,
  getMyTeacherAnnouncements
} from '../services/teacher-announcement.service.js';

export const createTeacherAnnouncementController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = createTeacherAnnouncementSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError('Invalid teacher announcement data.', 400);
    }

    const data = await createTeacherAnnouncement(
      schoolId,
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: 'Teacher announcement created.',
      data
    });
  }
);

export const getMyTeacherAnnouncementsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    if (!schoolId || !userId) {
      throw new AppError('Authentication or school context is missing.', 401);
    }

    const parsed = teacherAnnouncementQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError('Invalid teacher announcement filters.', 400);
    }

    const data = await getMyTeacherAnnouncements(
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
