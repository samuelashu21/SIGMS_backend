
import type { Prisma } from '../../../generated/prisma/client.js';

import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import type {
  NotificationCategory,
  NotificationCategoryPreference,
  NotificationPreferencesInput
} from '../types/notification.types.js';

const DEFAULT_PREFERENCES = {
  inAppEnabled: true,
  emailEnabled: false,
  categoryPreferences: {}
};

export const getNotificationPreferences = async (
  schoolId: string,
  userId: string
) => {
  const preference = await prisma.notificationPreference.findUnique({
    where: {
      schoolId_userId: {
        schoolId,
        userId
      }
    }
  });

  if (!preference) {
    return {
      ...DEFAULT_PREFERENCES,
      schoolId,
      userId
    };
  }

  return preference;
};

export const updateNotificationPreferences = async (
  schoolId: string,
  userId: string,
  input: NotificationPreferencesInput
) => {
  const membership = await prisma.userSchoolMembership.findFirst({
    where: {
      schoolId,
      userId,
      isActive: true,
      user: {
        isActive: true,
        deletedAt: null
      }
    }
  });

  if (!membership) {
    throw new AppError(
      'User is not an active member of this school.',
      403
    );
  }

  const existing = await prisma.notificationPreference.findUnique({
    where: {
      schoolId_userId: {
        schoolId,
        userId
      }
    }
  });

  const existingCategories =
    (existing?.categoryPreferences as Record<
      string,
      NotificationCategoryPreference
    > | null) ?? {};

  const mergedCategories = {
    ...existingCategories,
    ...input.categoryPreferences
  };

  return prisma.notificationPreference.upsert({
    where: {
      schoolId_userId: {
        schoolId,
        userId
      }
    },
    create: {
      schoolId,
      userId,
      inAppEnabled: input.inAppEnabled ?? true,
      emailEnabled: input.emailEnabled ?? false,
      categoryPreferences: mergedCategories as Prisma.InputJsonObject
    },
    update: {
      ...(input.inAppEnabled !== undefined && {
        inAppEnabled: input.inAppEnabled
      }),
      ...(input.emailEnabled !== undefined && {
        emailEnabled: input.emailEnabled
      }),
      ...(input.categoryPreferences && {
        categoryPreferences: mergedCategories as Prisma.InputJsonObject
      })
    }
  });
};

export const getEffectiveNotificationPreference = async (
  schoolId: string,
  userId: string,
  category: NotificationCategory
) => {
  const preference = await getNotificationPreferences(
    schoolId,
    userId
  );

  const categoryPreferences =
    (preference.categoryPreferences as Record<
      string,
      NotificationCategoryPreference
    > | null) ?? {};

  const categoryPreference = categoryPreferences[category];

  return {
    inAppEnabled:
      preference.inAppEnabled &&
      (categoryPreference?.inApp ?? true),

    emailEnabled:
      preference.emailEnabled &&
      (categoryPreference?.email ?? true)
  };
};
