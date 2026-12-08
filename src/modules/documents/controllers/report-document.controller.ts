
import type { Request, Response } from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  reportDocumentReferenceSchema
} from '../validators/report-document.validator.js';

import {
  uploadReportDocument,
  listReportDocuments,
  getReportDocumentForDownload
} from '../services/report-document.service.js';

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
 * Upload a report document.
 */
export const uploadReportDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);
  const userId = getUserId(req);

  const reference = reportDocumentReferenceSchema.parse(
    req.body
  );

  if (!req.file) {
    throw new AppError(
      'A report document file is required.',
      400
    );
  }

  const result = await uploadReportDocument(
    schoolId,
    userId,
    reference,
    req.file
  );

  res.status(201).json({
    success: true,
    message: 'Report document uploaded successfully.',
    data: result
  });
};

/**
 * List report documents.
 */
export const getReportDocumentList = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const reference = reportDocumentReferenceSchema.parse(
    req.query
  );

  const result = await listReportDocuments(
    schoolId,
    reference
  );

  res.status(200).json({
    success: true,
    data: result
  });
};

/**
 * Download a report document.
 */
export const downloadReportDocumentFile = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await getReportDocumentForDownload(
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
