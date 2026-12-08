
import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  authorizeDocumentDownload
} from '../services/document-download-authorization.service.js';

import type {
  DocumentCategory
} from '../types/document-permission.types.js';

export const requireDocumentDownload = (
  category: DocumentCategory
) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Validate tenant context
      const tenant = req.tenant;

      if (!tenant?.schoolId) {
        throw new AppError(
          'School tenant context is required.',
          403
        );
      }

      // Validate authenticated user
      const auth = req.auth;

      if (!auth?.sub || !auth?.role) {
        throw new AppError(
          'Authentication is required.',
          401
        );
      }

      // Validate document identifier
      const documentId = req.params.documentId;

      if (
        typeof documentId !== 'string' ||
        !documentId.trim()
      ) {
        throw new AppError(
          'A valid document identifier is required.',
          400
        );
      }

      // Authorize document download
      await authorizeDocumentDownload({
        schoolId: tenant.schoolId,
        documentId,
        userId: auth.sub,
        role: auth.role,
        category
      });

      return next();
    } catch (error) {
      return next(error);
    }
  };
};
