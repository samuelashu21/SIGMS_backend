
import type { Request, Response } from 'express';

import {
  AdmissionDocumentType
} from '../../../generated/prisma/client.js';

import { AppError } from '../../../utils/app-error.js';

import {
  uploadAdmissionDocument,
  listAdmissionDocuments,
  downloadAdmissionDocument,
  deleteAdmissionDocument
} from '../services/admission-document.service.js';

/**
 * Get and validate the tenant school ID.
 */
const getSchoolId = (req: Request): string => {
  const tenant = req.tenant;

  if (!tenant?.schoolId) {
    throw new AppError('School tenant context is required.', 403);
  }

  return tenant.schoolId;
};

/**
 * Get and validate the authenticated user ID.
 */
const getUserId = (req: Request): string => {
  const auth = req.auth;

  if (!auth?.sub) {
    throw new AppError('Authentication is required.', 401);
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
 * Validate the incoming document type against
 * the generated Prisma enum.
 */
const getDocumentType = (
  value: unknown
): AdmissionDocumentType => {
  const validTypes = Object.values(AdmissionDocumentType);

  if (
    typeof value !== 'string' ||
    !validTypes.includes(value as AdmissionDocumentType)
  ) {
    throw new AppError('Invalid admission document type.', 400);
  }

  return value as AdmissionDocumentType;
};

/**
 * Upload an admission document.
 */
export const uploadAdmissionDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);
  const applicationId = getRouteParam(req, 'applicationId');

  if (!req.file) {
    throw new AppError('A document file is required.', 400);
  }

  const documentType = getDocumentType(req.body.documentType);

  const result = await uploadAdmissionDocument(
    schoolId,
    applicationId,
    userId,
    req.file,
    documentType
  );

  res.status(201).json({
    success: true,
    message: 'Admission document uploaded successfully.',
    data: result
  });
};

/**
 * List all documents belonging to an admission application.
 */
export const getAdmissionDocumentList = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const applicationId = getRouteParam(req, 'applicationId');

  const result = await listAdmissionDocuments(
    schoolId,
    applicationId
  );

  res.status(200).json({
    success: true,
    data: result
  });
};

/**
 * Download an admission document.
 */
export const downloadAdmissionDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const documentId = getRouteParam(req, 'documentId');

  const result = await downloadAdmissionDocument(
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
 * Delete an admission document.
 */
export const removeAdmissionDocument = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const documentId = getRouteParam(req, 'documentId');

  const result = await deleteAdmissionDocument(
    schoolId,
    documentId
  );

  res.status(200).json({
    success: true,
    message: 'Admission document deleted successfully.',
    data: result
  });
};
