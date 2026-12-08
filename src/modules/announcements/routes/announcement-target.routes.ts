
import { Router } from 'express';

import {
  setAnnouncementTargetsController,
  getAnnouncementTargetsController
} from '../controllers/announcement-target.controller.js';

const router = Router();

router.put(
  '/:announcementId/targets',
  setAnnouncementTargetsController
);

router.get(
  '/:announcementId/targets',
  getAnnouncementTargetsController
);

export default router;
