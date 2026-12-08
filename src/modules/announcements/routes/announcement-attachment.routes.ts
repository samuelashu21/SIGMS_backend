
import { Router } from 'express';

import { announcementUpload } from '../middleware/announcement-upload.middleware.js';

import {
  uploadAnnouncementAttachmentController,
  getAnnouncementAttachmentsController,
  downloadAnnouncementAttachmentController,
  deleteAnnouncementAttachmentController
} from '../controllers/announcement-attachment.controller.js';

const router = Router();

router.post(
  '/:sourceType/:announcementId/attachments',
  announcementUpload.single('file'),
  uploadAnnouncementAttachmentController
);

router.get(
  '/:sourceType/:announcementId/attachments',
  getAnnouncementAttachmentsController
);

router.get(
  '/attachments/:attachmentId/download',
  downloadAnnouncementAttachmentController
);

router.delete(
  '/attachments/:attachmentId',
  deleteAnnouncementAttachmentController
);

export default router;
