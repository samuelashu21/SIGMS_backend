
import multer from 'multer';

import { env } from '../../../config/env.js';
import { AppError } from '../../../utils/app-error.js';

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: env.MAX_DOCUMENT_SIZE_MB * 1024 * 1024,
    files: env.MAX_DOCUMENT_FILES,
    fields: 20
  },
  fileFilter: (_req, file, callback) => {
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new AppError('Unsupported document format.', 400)
      );
    }

    callback(null, true);
  }
});

export const uploadSingleDocument = upload.single('document');

export const uploadMultipleDocuments = upload.array(
  'documents',
  env.MAX_DOCUMENT_FILES
);
