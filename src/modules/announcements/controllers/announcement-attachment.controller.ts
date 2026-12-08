
import type { Request, Response } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';
import { AppError } from '../../../utils/app-error.js';

import {
  uploadAnnouncementAttachment,
  getAnnouncementAttachments,
  getAnnouncementAttachmentFile,
  deleteAnnouncementAttachment
} from '../services/announcement-attachment.service.js';

const validSourceTypes = ['SCHOOL', 'CLASS', 'TEACHER'] as const;

type SourceType = (typeof validSourceTypes)[number];

/**
 * Safely extracts a string from Express route parameters.
 * Handles string | string[] | undefined.
 */
const getRouteParam = (
  value: string | string[] | undefined,
  paramName: string
): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(`Invalid or missing ${paramName}.`, 400);
  }

  return value.trim();
};

/**
 * Validates announcement source type.
 */
const getSourceType = (value: unknown): SourceType => {
  if (
    typeof value !== 'string' ||
    !validSourceTypes.includes(value as SourceType)
  ) {
    throw new AppError('Invalid announcement source type.', 400);
  }

  return value as SourceType;
};

/**
 * Upload announcement attachment.
 */
export const uploadAnnouncementAttachmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;
    const userId = req.auth?.sub;

    const announcementId = getRouteParam(
      req.params.announcementId,
      'announcementId'
    );

    const sourceType = getSourceType(req.params.sourceType);
    const file = req.file;

    if (!schoolId || !userId || !file) {
      throw new AppError(
        'Required attachment information is missing.',
        400
      );
    }

    const data = await uploadAnnouncementAttachment(
      schoolId,
      announcementId,
      sourceType,
      userId,
      file
    );

    res.status(201).json({
      success: true,
      message: 'Announcement attachment uploaded.',
      data: {
        id: data.id,
        originalName: data.originalName,
        mimeType: data.mimeType,
        size: data.size,
        createdAt: data.createdAt
      }
    });
  }
);

/**
 * Get all announcement attachments.
 */
export const getAnnouncementAttachmentsController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const announcementId = getRouteParam(
      req.params.announcementId,
      'announcementId'
    );

    const sourceType = getSourceType(req.params.sourceType);

    if (!schoolId) {
      throw new AppError('Required context is missing.', 400);
    }

    const data = await getAnnouncementAttachments(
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

/**
 * Download announcement attachment.
 */
export const downloadAnnouncementAttachmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const attachmentId = getRouteParam(
      req.params.attachmentId,
      'attachmentId'
    );

    if (!schoolId) {
      throw new AppError(
        'Required attachment context is missing.',
        400
      );
    }

    const { attachment, buffer } =
      await getAnnouncementAttachmentFile(
        schoolId,
        attachmentId
      );

    res.setHeader('Content-Type', attachment.mimeType);

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(
        attachment.originalName
      )}"`
    );

    res.setHeader('Content-Length', buffer.length);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.status(200).send(buffer);
  }
);

/**
 * Delete announcement attachment.
 */
export const deleteAnnouncementAttachmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const schoolId = req.tenant?.schoolId;

    const attachmentId = getRouteParam(
      req.params.attachmentId,
      'attachmentId'
    );

    if (!schoolId) {
      throw new AppError(
        'Required attachment context is missing.',
        400
      );
    }

    const data = await deleteAnnouncementAttachment(
      schoolId,
      attachmentId
    );

    res.status(200).json({
      success: true,
      message: 'Announcement attachment deleted.',
      data
    });
  }
);
