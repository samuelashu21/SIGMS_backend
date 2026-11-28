
import { Router } from 'express';

import {
  getMyNotificationsController,
  getMyNotificationController
} from '../controllers/user-notification.controller.js';

import {
  getNotificationPreferencesController,
  updateNotificationPreferencesController
} from '../controllers/notification-preference.controller.js';

import {
  markNotificationAsReadController,
  markNotificationAsUnreadController,
  markAllNotificationsAsReadController,
  getUnreadNotificationCountController
} from '../controllers/notification-read.controller.js';
import { getNotificationHistoryController, getNotificationHistoryDetailController } from '../controllers/notification-history.controller.js';

const router = Router();

// Preferences
router.get('/me/preferences', getNotificationPreferencesController);
router.patch('/me/preferences', updateNotificationPreferencesController);

// Read/unread management
router.get('/me/unread-count', getUnreadNotificationCountController);
router.patch('/me/read-all', markAllNotificationsAsReadController);

router.patch(
  '/me/:notificationId/read',
  markNotificationAsReadController
);

router.patch(
  '/me/:notificationId/unread',
  markNotificationAsUnreadController
);

// Notification retrieval
router.get('/me', getMyNotificationsController);
router.get('/:notificationId', getMyNotificationController);
router.get('/me/history', getNotificationHistoryController);

router.get(
  '/me/history/:notificationId',
  getNotificationHistoryDetailController
);
export default router;
