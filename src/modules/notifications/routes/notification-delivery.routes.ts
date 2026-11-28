
import { Router } from 'express';

import {
  getNotificationDeliveryHistoryController,
  getNotificationDeliveryStatusController
} from '../controllers/notification-delivery.controller.js';

const router = Router();

// These endpoints should be mounted behind school authentication
// and restricted to authorized school administrators.
router.get('/', getNotificationDeliveryHistoryController);

router.get(
  '/notifications/:notificationId',
  getNotificationDeliveryStatusController
);

export default router;
