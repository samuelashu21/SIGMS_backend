
import { Router } from 'express';

import {
  createSchoolAnnouncementController,
  getSchoolAnnouncementsController,
  getSchoolAnnouncementController,
  updateSchoolAnnouncementController,
  publishSchoolAnnouncementController,
  archiveSchoolAnnouncementController
} from '../controllers/school-announcement.controller.js';

const router = Router();

router.post('/', createSchoolAnnouncementController);
router.get('/', getSchoolAnnouncementsController);

router.get('/:announcementId', getSchoolAnnouncementController);
router.patch('/:announcementId', updateSchoolAnnouncementController);
router.patch('/:announcementId/publish', publishSchoolAnnouncementController);
router.patch('/:announcementId/archive', archiveSchoolAnnouncementController);

export default router;
