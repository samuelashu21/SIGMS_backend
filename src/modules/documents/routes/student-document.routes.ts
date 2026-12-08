
import { Router } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';

import { authenticate } from '../../auth/middleware/auth.middleware.js';

 
import { requireDocumentDownload } from
  '../middleware/document-download.middleware.js';
import { uploadSingleDocument } from
  '../middleware/document-upload.middleware.js';

import {
  requireDocumentAccess,
  requireSchoolDocumentManager
} from '../middleware/document-access.middleware.js';

import {
  uploadStudentDocument,
  listStudentDocuments,
  getStudentDocumentDetails,
  downloadStudentDocumentFile,
  updateStudentDocumentDetails,
  archiveStudentDocumentRecord
} from '../controllers/student-document.controller.js';
import { requireSchoolMembership } from '../../schools/index.js';

const router = Router({
  mergeParams: true
});

// Authentication and school membership
router.use(authenticate);
router.use(requireSchoolMembership);

// Upload student document
router.post(
  '/',
  requireSchoolDocumentManager,
  uploadSingleDocument,
  asyncHandler(uploadStudentDocument)
);

// List student documents
router.get(
  '/',
  asyncHandler(listStudentDocuments)
);

// Get student document details
router.get(
  '/:documentId',
  requireDocumentAccess('STUDENT', 'VIEW'),
  asyncHandler(getStudentDocumentDetails)
);

// Download student document
router.get(
  '/:documentId/download',
  requireDocumentAccess('STUDENT', 'VIEW'),
  asyncHandler(downloadStudentDocumentFile)
);

// Update student document details
router.patch(
  '/:documentId',
  requireDocumentAccess('STUDENT', 'UPDATE'),
  asyncHandler(updateStudentDocumentDetails)
);

// Archive student document
router.patch(
  '/:documentId/archive',
  requireDocumentAccess('STUDENT', 'ARCHIVE'),
  asyncHandler(archiveStudentDocumentRecord)
);

router.get(
  '/:documentId/download',
  requireDocumentDownload('STUDENT'),
  asyncHandler(downloadStudentDocumentFile)
);

export default router;
