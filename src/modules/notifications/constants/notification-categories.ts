
import type {
  NotificationCategory,
  NotificationPriority
} from '../types/notification.types.js';

export interface NotificationCategoryDefinition {
  label: string;
  description: string;
  defaultPriority: NotificationPriority;
  allowEmail: boolean;
}

export const NOTIFICATION_CATEGORY_CONFIG: Record<
  NotificationCategory,
  NotificationCategoryDefinition
> = {
  GENERAL: {
    label: 'General',
    description: 'General school updates and messages.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  ACADEMIC: {
    label: 'Academic',
    description: 'Academic activities and progress updates.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  ATTENDANCE: {
    label: 'Attendance',
    description: 'Student attendance and absence notifications.',
    defaultPriority: 'HIGH',
    allowEmail: true
  },
  EXAMINATION: {
    label: 'Examination',
    description: 'Examination schedules and examination updates.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  MARKS: {
    label: 'Marks',
    description: 'Marks entry, submission, and approval updates.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  RESULTS: {
    label: 'Results',
    description: 'Published academic results and grades.',
    defaultPriority: 'HIGH',
    allowEmail: true
  },
  REPORT: {
    label: 'Report',
    description: 'Report cards, transcripts, and academic reports.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  ADMISSION: {
    label: 'Admission',
    description: 'Admission application status updates.',
    defaultPriority: 'HIGH',
    allowEmail: true
  },
  ENROLLMENT: {
    label: 'Enrollment',
    description: 'Student registration and enrollment updates.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  TIMETABLE: {
    label: 'Timetable',
    description: 'Class timetable and schedule changes.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  ANNOUNCEMENT: {
    label: 'Announcement',
    description: 'School and class announcements.',
    defaultPriority: 'NORMAL',
    allowEmail: true
  },
  SYSTEM: {
    label: 'System',
    description: 'Important platform and account notifications.',
    defaultPriority: 'HIGH',
    allowEmail: true
  }
};

export const NOTIFICATION_CATEGORIES = Object.keys(
  NOTIFICATION_CATEGORY_CONFIG
) as NotificationCategory[];

export const getNotificationCategoryConfig = (
  category: NotificationCategory
) => NOTIFICATION_CATEGORY_CONFIG[category];

export const getDefaultNotificationPriority = (
  category: NotificationCategory
): NotificationPriority =>
  NOTIFICATION_CATEGORY_CONFIG[category].defaultPriority;
