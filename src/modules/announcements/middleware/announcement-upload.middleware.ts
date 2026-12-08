
import multer from 'multer';

import {
  ALLOWED_ANNOUNCEMENT_MIME_TYPES,
  MAX_ANNOUNCEMENT_ATTACHMENT_SIZE
} from '../config/announcement-storage.js';

import { AppError } from '../../../utils/app-error.js';

export const announcementUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_ANNOUNCEMENT_ATTACHMENT_SIZE,
    files: 5
  },

  fileFilter: (_req, file, callback) => {
    const allowed = (
      ALLOWED_ANNOUNCEMENT_MIME_TYPES as readonly string[]
    ).includes(file.mimetype);

    if (!allowed) {
      callback(
        new AppError('Unsupported announcement attachment type.', 400)
      );
      return;
    }

    callback(null, true);
  }
});
