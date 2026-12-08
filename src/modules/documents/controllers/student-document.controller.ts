
import type { Request, Response } from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  createStudentDocumentSchema,
  studentDocumentQuerySchema,
  updateStudentDocumentSchema
} from '../validators/student-document.validator.js';

import {
  createStudentDocument,
  getStudentDocument,
  getStudentDocuments,
  downloadStudentDocument,
  updateStudentDocument,
  archiveStudentDocument
} from '../services/student-document.service.js';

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
 * Upload a student document.
 */
export const uploadStudentDocument = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);

  const input = createStudentDocumentSchema.parse(
    req.body
  );

  if (!req.file) {
    throw new AppError(
      'A document file is required.',
      400
    );
  }

  const result = await createStudentDocument(
    schoolId,
    userId,
    input,
    req.file
  );

  res.status(201).json({
    success: true,
    message: 'Student document uploaded successfully.',
    data: result
  });
};

/**
 * List student documents.
 */
export const listStudentDocuments = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const filters = studentDocumentQuerySchema.parse(
    req.query
  );

  const result = await getStudentDocuments(
    schoolId,
    filters
  );

  res.status(200).json({
    success: true,
    data: result.documents,
    pagination: result.pagination
  });
};

/**
 * Get student document details.
 */
export const getStudentDocumentDetails = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await getStudentDocument(
    schoolId,
    documentId
  );

  res.status(200).json({
    success: true,
    data: result
  });
};

/**
 * Download a student document.
 */
export const downloadStudentDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await downloadStudentDocument(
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
 * Update student document details.
 */
export const updateStudentDocumentDetails = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const input = updateStudentDocumentSchema.parse(
    req.body
  );

  const result = await updateStudentDocument(
    schoolId,
    documentId,
    input
  );

  res.status(200).json({
    success: true,
    message: 'Student document updated successfully.',
    data: result
  });
};

/**
 * Archive a student document.
 */
export const archiveStudentDocumentRecord = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await archiveStudentDocument(
    schoolId,
    documentId,
    userId
  );

  res.status(200).json({
    success: true,
    message: 'Student document archived successfully.',
    data: result
  });
};
