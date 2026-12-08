
import { Router } from 'express';

import {
  createTeacherAnnouncementController,
  getMyTeacherAnnouncementsController
} from '../controllers/teacher-announcement.controller.js';

const router = Router();

router.post('/', createTeacherAnnouncementController);
router.get('/me', getMyTeacherAnnouncementsController);

export default router;
