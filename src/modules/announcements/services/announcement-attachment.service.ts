
import {
  mkdir,
  writeFile,
  unlink,
  readFile
} from 'node:fs/promises';

import path from 'node:path';
import { randomUUID } from 'node:crypto';

import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  ANNOUNCEMENT_STORAGE_DIRECTORY
} from '../config/announcement-storage.js';

type SourceType = 'SCHOOL' | 'CLASS' | 'TEACHER';

interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const mimeExtensions: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx'
};

const validateAnnouncement = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  if (sourceType === 'SCHOOL') {
    return prisma.schoolAnnouncement.findFirst({
      where: { id: announcementId, schoolId },
      select: { id: true, status: true }
    });
  }

  if (sourceType === 'CLASS') {
    return prisma.classAnnouncement.findFirst({
      where: { id: announcementId, schoolId },
      select: { id: true, status: true }
    });
  }

  return prisma.teacherAnnouncement.findFirst({
    where: { id: announcementId, schoolId },
    select: { id: true, status: true }
  });
};

export const uploadAnnouncementAttachment = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType,
  uploadedById: string,
  file: UploadedFile
) => {
  const announcement = await validateAnnouncement(
    schoolId,
    announcementId,
    sourceType
  );

  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  if (announcement.status !== 'DRAFT') {
    throw new AppError(
      'Attachments can only be added to draft announcements.',
      409
    );
  }

  const extension = mimeExtensions[file.mimetype];

  if (!extension) {
    throw new AppError('Unsupported attachment type.', 400);
  }

  const directory = path.join(
    ANNOUNCEMENT_STORAGE_DIRECTORY,
    schoolId,
    announcementId
  );

  await mkdir(directory, { recursive: true });

  const storedName = `${randomUUID()}${extension}`;
  const absolutePath = path.join(directory, storedName);

  await writeFile(absolutePath, file.buffer, { flag: 'wx' });

  try {
    return await prisma.announcementAttachment.create({
      data: {
        schoolId,
        announcementId,
        sourceType,
        originalName: path.basename(file.originalname).slice(0, 255),
        storedName,
        mimeType: file.mimetype,
        size: file.size,
        storagePath: absolutePath,
        uploadedById
      }
    });
  } catch (error) {
    await unlink(absolutePath).catch(() => undefined);
    throw error;
  }
};

export const getAnnouncementAttachments = async (
  schoolId: string,
  announcementId: string,
  sourceType: SourceType
) => {
  const announcement = await validateAnnouncement(
    schoolId,
    announcementId,
    sourceType
  );

  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  return prisma.announcementAttachment.findMany({
    where: {
      schoolId,
      announcementId,
      sourceType
    },
    select: {
      id: true,
      originalName: true,
      mimeType: true,
      size: true,
      createdAt: true
    },
    orderBy: { createdAt: 'asc' }
  });
};

export const getAnnouncementAttachmentFile = async (
  schoolId: string,
  attachmentId: string
) => {
  const attachment = await prisma.announcementAttachment.findFirst({
    where: {
      id: attachmentId,
      schoolId
    }
  });

  if (!attachment) {
    throw new AppError('Announcement attachment not found.', 404);
  }

  const root = path.resolve(ANNOUNCEMENT_STORAGE_DIRECTORY);
  const filePath = path.resolve(attachment.storagePath);

  if (!filePath.startsWith(`${root}${path.sep}`)) {
    throw new AppError('Invalid attachment storage location.', 403);
  }

  const buffer = await readFile(filePath).catch(() => {
    throw new AppError('Attachment file is unavailable.', 404);
  });

  return { attachment, buffer };
};

export const deleteAnnouncementAttachment = async (
  schoolId: string,
  attachmentId: string
) => {
  const attachment = await prisma.announcementAttachment.findFirst({
    where: {
      id: attachmentId,
      schoolId
    }
  });

  if (!attachment) {
    throw new AppError('Announcement attachment not found.', 404);
  }

  const announcement = await validateAnnouncement(
    schoolId,
    attachment.announcementId,
    attachment.sourceType
  );

  if (!announcement || announcement.status !== 'DRAFT') {
    throw new AppError(
      'Attachments can only be removed from draft announcements.',
      409
    );
  }

  await prisma.announcementAttachment.delete({
    where: { id: attachment.id }
  });

  await unlink(attachment.storagePath).catch(() => undefined);

  return { id: attachment.id };
};
