
import type { Request, Response } from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  updateDocumentMetadataSchema
} from '../validators/document-metadata.validator.js';

import {
  getDocumentMetadata,
  updateDocumentMetadata
} from '../services/document-metadata.service.js';

import type {
  DocumentCategory
} from '../types/document-permission.types.js';

/**
 * Supported document categories.
 */
const allowedCategories: DocumentCategory[] = [
  'STUDENT',
  'ADMISSION',
  'TEACHER',
  'REPORT'
];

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
 * Validate the document category.
 */
const getCategory = (
  value: string
): DocumentCategory => {
  if (!allowedCategories.includes(value as DocumentCategory)) {
    throw new AppError(
      'Unsupported document category.',
      400
    );
  }

  return value as DocumentCategory;
};

/**
 * Get document metadata details.
 */
export const getDocumentMetadataDetails = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const category = getCategory(
    getRouteParam(req, 'category')
  );

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const result = await getDocumentMetadata(
    schoolId,
    category,
    documentId
  );

  if (!result) {
    res.status(404).json({
      success: false,
      message: 'Document not found.'
    });

    return;
  }

  res.status(200).json({
    success: true,
    data: result
  });
};

/**
 * Update document metadata.
 */
export const updateDocumentMetadataDetails = async (
  req: Request,
  res: Response
) => {
  const schoolId = getSchoolId(req);

  const category = getCategory(
    getRouteParam(req, 'category')
  );

  const documentId = getRouteParam(
    req,
    'documentId'
  );

  const input = updateDocumentMetadataSchema.parse(
    req.body
  );

  const result = await updateDocumentMetadata(
    schoolId,
    category,
    documentId,
    input
  );

  res.status(200).json({
    success: true,
    message: 'Document metadata updated successfully.',
    data: result
  });
};
