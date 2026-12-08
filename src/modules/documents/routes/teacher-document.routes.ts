
import { Router } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';

import { authenticate } from
  '../../auth/middleware/auth.middleware.js';
 
import { uploadSingleDocument } from
  '../middleware/document-upload.middleware.js';

import {
  requireDocumentAccess,
  requireSchoolDocumentManager
} from '../middleware/document-access.middleware.js';

import {
  uploadTeacherDocument,
  listTeacherDocuments,
  downloadTeacherDocumentFile,
  archiveTeacherDocumentRecord
} from '../controllers/teacher-document.controller.js';
import { requireDocumentDownload } from
  '../middleware/document-download.middleware.js';
import { requireSchoolMembership } from '../../schools/index.js';


const router = Router({ mergeParams: true });

// Authentication and school membership
router.use(authenticate);
router.use(requireSchoolMembership);

// Upload teacher document
router.post(
  '/',
  requireSchoolDocumentManager,
  uploadSingleDocument,
  asyncHandler(uploadTeacherDocument)
);

// List teacher documents
router.get(
  '/teachers/:teacherId',
  asyncHandler(listTeacherDocuments)
);

// Download teacher document
router.get(
  '/:documentId/download',
  requireDocumentAccess('TEACHER', 'DOWNLOAD'),
  asyncHandler(downloadTeacherDocumentFile)
);

// Archive teacher document
router.patch(
  '/:documentId/archive',
  requireDocumentAccess('TEACHER', 'ARCHIVE'),
  asyncHandler(archiveTeacherDocumentRecord)
);
router.get(
  '/:documentId/download',
  requireDocumentDownload('TEACHER'),
  asyncHandler(downloadTeacherDocumentFile)
);

export default router;
