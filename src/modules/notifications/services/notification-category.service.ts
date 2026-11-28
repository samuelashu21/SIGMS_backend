
import {
  NOTIFICATION_CATEGORY_CONFIG,
  NOTIFICATION_CATEGORIES,
  getNotificationCategoryConfig
} from '../constants/notification-categories.js';

import type {
  NotificationCategory
} from '../types/notification.types.js';

export const getNotificationCategories = () => {
  return NOTIFICATION_CATEGORIES.map((category) => ({
    category,
    ...getNotificationCategoryConfig(category)
  }));
};

export const getNotificationCategory = (
  category: NotificationCategory
) => {
  return {
    category,
    ...NOTIFICATION_CATEGORY_CONFIG[category]
  };
};

export const isValidNotificationCategory = (
  category: string
): category is NotificationCategory => {
  return Object.prototype.hasOwnProperty.call(
    NOTIFICATION_CATEGORY_CONFIG,
    category
  );
};
