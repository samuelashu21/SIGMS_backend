
import { Router } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';

import { authenticate } from
  '../../auth/middleware/auth.middleware.js';

 
import { uploadSingleDocument } from
  '../middleware/document-upload.middleware.js';

import {
  requireSchoolDocumentManager
} from '../middleware/document-access.middleware.js';

import {
  uploadAdmissionDocumentFile,
  getAdmissionDocumentList,
  downloadAdmissionDocumentFile,
  removeAdmissionDocument
} from '../controllers/admission-document.controller.js';
import { requireDocumentDownload } from
  '../middleware/document-download.middleware.js';
import { requireSchoolMembership } from '../../schools/index.js';

const router = Router({ mergeParams: true });

// Authentication and school membership
router.use(authenticate);
router.use(requireSchoolMembership);

// Upload admission document
router.post(
  '/applications/:applicationId/documents',
  requireSchoolDocumentManager,
  uploadSingleDocument,
  asyncHandler(uploadAdmissionDocumentFile)
);

// Get admission document list
router.get(
  '/applications/:applicationId/documents',
  requireSchoolDocumentManager,
  asyncHandler(getAdmissionDocumentList)
);

// Download admission document
router.get(
  '/:documentId/download',
  requireSchoolDocumentManager,
  asyncHandler(downloadAdmissionDocumentFile)
);

// Delete admission document
router.delete(
  '/:documentId',
  requireSchoolDocumentManager,
  asyncHandler(removeAdmissionDocument)
);

router.get(
  '/:documentId/download',
  requireDocumentDownload('ADMISSION'),
  asyncHandler(downloadAdmissionDocumentFile)
);

export default router;
