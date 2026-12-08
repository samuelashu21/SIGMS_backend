
import { randomUUID } from 'node:crypto';
import {
  mkdir,
  writeFile,
  readFile,
  unlink,
  stat
} from 'node:fs/promises';
import path from 'node:path';

import { fileTypeFromBuffer } from 'file-type';

import { env } from '../../../config/env.js';
import { AppError } from '../../../utils/app-error.js';

export interface StoredDocument {
  originalName: string;
  storedName: string;
  mimeType: string;
  extension: string;
  size: number;
  storagePath: string;
}

// Backend-controlled storage categories.
// Clients cannot define arbitrary storage directories.
const ALLOWED_STORAGE_CATEGORIES = [
  'students',
  'admissions',
  'teachers',
  'reports'
] as const;

const ALLOWED_DOCUMENT_TYPES: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx'
  ],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ]
};

const storageRoot = path.resolve(env.STORAGE_PATH);

const resolveStoragePath = (relativePath: string) => {
  const absolutePath = path.resolve(storageRoot, relativePath);

  if (
    absolutePath !== storageRoot &&
    !absolutePath.startsWith(`${storageRoot}${path.sep}`)
  ) {
    throw new AppError('Invalid storage path.', 400);
  }

  return absolutePath;
};

export const storePrivateDocument = async (
  buffer: Buffer,
  originalName: string,
  category: string
): Promise<StoredDocument> => {
  // Validate category before performing any file operations.
  if (
    !ALLOWED_STORAGE_CATEGORIES.includes(
      category as typeof ALLOWED_STORAGE_CATEGORIES[number]
    )
  ) {
    throw new AppError('Invalid document category.', 400);
  }

  const maxBytes = env.MAX_DOCUMENT_SIZE_MB * 1024 * 1024;

  if (!buffer.length || buffer.length > maxBytes) {
    throw new AppError('Document size is invalid.', 400);
  }

  const detectedType = await fileTypeFromBuffer(buffer);

  if (!detectedType) {
    throw new AppError('Unsupported or unrecognized document.', 400);
  }

  const allowedExtensions =
    ALLOWED_DOCUMENT_TYPES[detectedType.mime];

  if (
    !allowedExtensions ||
    !allowedExtensions.includes(`.${detectedType.ext}`)
  ) {
    throw new AppError('Document format is not permitted.', 400);
  }

  const extension = `.${detectedType.ext}`;
  const storedName = `${randomUUID()}${extension}`;

  // Category is restricted to the backend-defined allowlist.
  const relativeDirectory = path.join('documents', category);
  const absoluteDirectory = resolveStoragePath(relativeDirectory);

  await mkdir(absoluteDirectory, { recursive: true });

  const relativePath = path.join(relativeDirectory, storedName);
  const absolutePath = resolveStoragePath(relativePath);

  await writeFile(absolutePath, buffer, {
    flag: 'wx',
    mode: 0o600
  });

  return {
    originalName: path.basename(originalName),
    storedName,
    mimeType: detectedType.mime,
    extension,
    size: buffer.length,
    storagePath: relativePath
  };
};

export const readPrivateDocument = async (
  relativePath: string
): Promise<Buffer> => {
  const absolutePath = resolveStoragePath(relativePath);

  try {
    await stat(absolutePath);
    return await readFile(absolutePath);
  } catch {
    throw new AppError('Document not found.', 404);
  }
};

export const deletePrivateDocument = async (
  relativePath: string
): Promise<void> => {
  const absolutePath = resolveStoragePath(relativePath);

  try {
    await unlink(absolutePath);
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return;
    }

    throw error;
  }
};
