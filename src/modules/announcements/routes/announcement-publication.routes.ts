
import { Router } from 'express';

import {
  scheduleAnnouncementController,
  publishAnnouncementController,
  cancelScheduledAnnouncementController,
  archiveAnnouncementController,
  getAnnouncementPublicationHistoryController
} from '../controllers/announcement-publication.controller.js';

const router = Router();

router.get(
  '/:announcementId/publication-history',
  getAnnouncementPublicationHistoryController
);

router.patch(
  '/:announcementId/schedule',
  scheduleAnnouncementController
);

router.patch(
  '/:announcementId/publish',
  publishAnnouncementController
);

router.patch(
  '/:announcementId/cancel-schedule',
  cancelScheduledAnnouncementController
);

router.patch(
  '/:announcementId/archive',
  archiveAnnouncementController
);

export default router;
