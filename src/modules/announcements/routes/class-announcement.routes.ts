
import { Router } from 'express';

import {
  createClassAnnouncementController,
  getClassAnnouncementsController,
  getClassAnnouncementController
} from '../controllers/class-announcement.controller.js';

const router = Router();

router.post('/', createClassAnnouncementController);
router.get('/', getClassAnnouncementsController);
router.get('/:announcementId', getClassAnnouncementController);

export default router;
