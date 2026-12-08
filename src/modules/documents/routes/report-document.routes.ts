
import { Router } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';

import { authenticate } from
  '../../auth/middleware/auth.middleware.js';

 
import { uploadSingleDocument } from
  '../middleware/document-upload.middleware.js';

import {
  uploadReportDocumentFile,
  getReportDocumentList,
  downloadReportDocumentFile
} from '../controllers/report-document.controller.js';
import { requireDocumentDownload } from
  '../middleware/document-download.middleware.js';
import { requireSchoolMembership } from '../../schools/index.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireSchoolMembership);

router.post(
  '/',
  uploadSingleDocument,
  asyncHandler(uploadReportDocumentFile)
);

router.get(
  '/',
  asyncHandler(getReportDocumentList)
);

router.get(
  '/:documentId/download',
  asyncHandler(downloadReportDocumentFile)
);

router.get(
  '/:documentId/download',
  requireDocumentDownload('REPORT'),
  asyncHandler(downloadReportDocumentFile)
);

export default router;
