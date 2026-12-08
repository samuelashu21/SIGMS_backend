
import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { AppError } from '../../../utils/app-error.js';

import {
  authorizeDocumentAccess
} from '../services/document-access.service.js';

import type {
  DocumentAction,
  DocumentCategory
} from '../types/document-permission.types.js';

/**
 * Restricts document operations based on document category,
 * requested action, and resource-level access permissions.
 *
 * Validates:
 * - Tenant context
 * - Authenticated user
 * - Document/resource identifier
 * - Resource-level authorization
 */
export const requireDocumentAccess = (
  category: DocumentCategory,
  action: DocumentAction,
  parameterName = 'documentId'
) => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // --------------------------------------------------
      // 1. Validate tenant context
      // --------------------------------------------------

      const tenant = req.tenant;

      if (!tenant?.schoolId) {
        throw new AppError(
          'School tenant context is required.',
          403
        );
      }

      // --------------------------------------------------
      // 2. Validate authentication context
      // --------------------------------------------------

      const auth = req.auth;

      if (!auth?.sub || !auth?.role) {
        throw new AppError(
          'Authentication is required.',
          401
        );
      }

      // --------------------------------------------------
      // 3. Validate resource identifier
      // --------------------------------------------------

      const resourceId = req.params[parameterName];

      if (
        typeof resourceId !== 'string' ||
        !resourceId.trim()
      ) {
        throw new AppError(
          'A valid document identifier is required.',
          400
        );
      }

      // --------------------------------------------------
      // 4. Authorize document access
      // --------------------------------------------------

      await authorizeDocumentAccess({
        schoolId: tenant.schoolId,
        userId: auth.sub,
        role: auth.role,
        category,
        action,
        resourceId
      });

      // --------------------------------------------------
      // 5. Continue request
      // --------------------------------------------------

      return next();

    } catch (error) {
      return next(error);
    }
  };
};

/**
 * Restricts school document management operations
 * to authorized school-level administrative roles.
 *
 * Allowed roles:
 * - SCHOOL_ADMIN
 * - PRINCIPAL
 * - VICE_PRINCIPAL
 * - REGISTRAR
 */
export const requireSchoolDocumentManager = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    // --------------------------------------------------
    // 1. Validate authentication context
    // --------------------------------------------------

    const auth = req.auth;

    if (!auth?.sub || !auth?.role) {
      throw new AppError(
        'Authentication is required.',
        401
      );
    }

    // --------------------------------------------------
    // 2. Define authorized management roles
    // --------------------------------------------------

    const allowedRoles = [
      'SCHOOL_ADMIN',
      'PRINCIPAL',
      'VICE_PRINCIPAL',
      'REGISTRAR'
    ] as const;

    // --------------------------------------------------
    // 3. Validate role permission
    // --------------------------------------------------

    if (
      !allowedRoles.some(
        (allowedRole) => allowedRole === auth.role
      )
    ) {
      throw new AppError(
        'Document management permission required.',
        403
      );
    }

    // --------------------------------------------------
    // 4. Continue request
    // --------------------------------------------------

    return next();

  } catch (error) {
    return next(error);
  }
};
