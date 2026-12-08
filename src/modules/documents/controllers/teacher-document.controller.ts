
import type { Request, Response } from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  createTeacherDocumentSchema
} from '../validators/teacher-document.validator.js';

import {
  createTeacherDocument,
  getTeacherDocuments,
  downloadTeacherDocument,
  archiveTeacherDocument
} from '../services/teacher-document.service.js';

/**
 * Get and validate the tenant school ID.
 */
const getSchoolId = (req: Request): string => {
  const tenant = req.tenant;

  if (!tenant?.schoolId) {
    throw new AppError(
      'School tenant context is required.',
      403
    );
  }

  return tenant.schoolId;
};

/**
 * Get and validate the authenticated user ID.
 */
const getUserId = (req: Request): string => {
  const auth = req.auth;

  if (!auth?.sub) {
    throw new AppError(
      'Authentication is required.',
      401
    );
  }

  return auth.sub;
};

/**
 * Get and validate an Express route parameter.
 */
const getRouteParam = (
  req: Request,
  paramName: string
): string => {
  const value = req.params[paramName];

  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(
      `Invalid or missing parameter: ${paramName}.`,
      400
    );
  }

  return value.trim();
};

/**
 * Upload a teacher document.
 */
export const uploadTeacherDocument = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);

  const input = createTeacherDocumentSchema.parse(
    req.body
  );

  if (!req.file) {
    throw new AppError(
      'A document file is required.',
      400
    );
  }

  const result = await createTeacherDocument(
    schoolId,
    userId,
    input,
    req.file
  );

  res.status(201).json({
    success: true,
    message: 'Teacher document uploaded successfully.',
    data: result
  });
};

/**
 * List documents belonging to a teacher.
 */
export const listTeacherDocuments = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const teacherId = getRouteParam(
    req,
    'teacherId'
  );

  const result = await getTeacherDocuments(
    schoolId,
    teacherId
  );

  res.status(200).json({
    success: true,
    data: result
  });
};

/**
 * Download a teacher document.
 */
export const downloadTeacherDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await downloadTeacherDocument(
    schoolId,
    documentId
  );

  res.setHeader('Content-Type', result.mimeType);

  res.setHeader(
    'Content-Disposition',
    `attachment; filename*=UTF-8''${encodeURIComponent(result.originalName)}`
  );

  res.setHeader('Content-Length', result.fileSize);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  res.status(200).send(result.buffer);
};

/**
 * Archive a teacher document.
 */
export const archiveTeacherDocumentRecord = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await archiveTeacherDocument(
    schoolId,
    documentId,
    userId
  );

  res.status(200).json({
    success: true,
    message: 'Teacher document archived successfully.',
    data: result
  });
};
