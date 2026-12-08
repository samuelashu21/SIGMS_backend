
import path from 'node:path';

export const ANNOUNCEMENT_STORAGE_DIRECTORY = path.resolve(
  process.env.STORAGE_PATH ?? 'private-uploads',
  'announcements'
);

export const MAX_ANNOUNCEMENT_ATTACHMENT_SIZE =
  10 * 1024 * 1024;

export const ALLOWED_ANNOUNCEMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
] as const;
