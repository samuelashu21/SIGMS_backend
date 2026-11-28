
export type NotificationCategory =
  | 'GENERAL'
  | 'ACADEMIC'
  | 'ATTENDANCE'
  | 'EXAMINATION'
  | 'MARKS'
  | 'RESULTS'
  | 'REPORT'
  | 'ADMISSION'
  | 'ENROLLMENT'
  | 'TIMETABLE'
  | 'ANNOUNCEMENT'
  | 'SYSTEM';

export type NotificationPriority =
  | 'LOW'
  | 'NORMAL'
  | 'HIGH'
  | 'URGENT';

export type NotificationChannel =
  | 'IN_APP'
  | 'EMAIL';

export type NotificationDeliveryStatus =
  | 'PENDING'
  | 'SENT'
  | 'FAILED';

export interface CreateNotificationInput {
  recipientId: string;
  actorId?: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
  expiresAt?: Date;
}


export interface NotificationCategoryPreference {
  inApp?: boolean;
  email?: boolean;
}

export interface NotificationPreferencesInput {
  inAppEnabled?: boolean;
  emailEnabled?: boolean;
  categoryPreferences?: Partial<
    Record<NotificationCategory, NotificationCategoryPreference>
  >;
}

