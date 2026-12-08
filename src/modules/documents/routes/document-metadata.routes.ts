
import { Router } from 'express';

import { asyncHandler } from '../../../utils/async-handler.js';

import { authenticate } from
  '../../auth/middleware/auth.middleware.js';
 
import {
  requireSchoolDocumentManager
} from '../middleware/document-access.middleware.js';

import {
  getDocumentMetadataDetails,
  updateDocumentMetadataDetails
} from '../controllers/document-metadata.controller.js';
import { requireSchoolMembership } from '../../schools/index.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireSchoolMembership);
router.use(requireSchoolDocumentManager);

router.get(
  '/:category/:documentId',
  asyncHandler(getDocumentMetadataDetails)
);

router.patch(
  '/:category/:documentId',
  asyncHandler(updateDocumentMetadataDetails)
);

export default router;
