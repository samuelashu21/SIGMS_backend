
import { Router } from 'express';

import {
  getParentAnnouncementsController
} from '../controllers/parent-announcement.controller.js';

const router = Router();

router.get('/me', getParentAnnouncementsController);

export default router;
