
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  storePrivateDocument,
  readPrivateDocument,
  deletePrivateDocument
} from './private-storage.service.js';

import type {
  TeacherDocumentType
} from '../../../generated/prisma/client.js';

interface CreateTeacherDocumentInput {
  teacherId: string;
  documentType: TeacherDocumentType;
  title: string;
  description?: string;
}

export const createTeacherDocument = async (
  schoolId: string,
  uploadedById: string,
  input: CreateTeacherDocumentInput,
  file: Express.Multer.File
) => {
  const teacher = await prisma.teacherProfile.findFirst({
    where: {
      id: input.teacherId,
      schoolId,
      isActive: true
    },
    select: {
      id: true
    }
  });

  if (!teacher) {
    throw new AppError('Teacher profile not found.', 404);
  }

  const stored = await storePrivateDocument(
    file.buffer,
    file.originalname,
    'teachers'
  );

  try {
    return await prisma.teacherDocument.create({
      data: {
        schoolId,
        teacherId: teacher.id,
        documentType: input.documentType,
        title: input.title,
        description: input.description,
        originalName: stored.originalName,
        storedName: stored.storedName,
        mimeType: stored.mimeType,
        extension: stored.extension,
        fileSize: stored.size,
        storagePath: stored.storagePath,
        uploadedById
      },
      select: {
        id: true,
        teacherId: true,
        documentType: true,
        title: true,
        description: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        status: true,
        uploadedById: true,
        createdAt: true
      }
    });
  } catch (error) {
    await deletePrivateDocument(stored.storagePath);
    throw error;
  }
};

export const getTeacherDocuments = async (
  schoolId: string,
  teacherId: string
) => {
  const teacher = await prisma.teacherProfile.findFirst({
    where: {
      id: teacherId,
      schoolId
    },
    select: { id: true }
  });

  if (!teacher) {
    throw new AppError('Teacher profile not found.', 404);
  }

  return prisma.teacherDocument.findMany({
    where: {
      schoolId,
      teacherId,
      status: 'ACTIVE'
    },
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      teacherId: true,
      documentType: true,
      title: true,
      description: true,
      originalName: true,
      mimeType: true,
      fileSize: true,
      status: true,
      createdAt: true
    }
  });
};

export const downloadTeacherDocument = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.teacherDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    }
  });

  if (!document) {
    throw new AppError('Teacher document not found.', 404);
  }

  const buffer = await readPrivateDocument(document.storagePath);

  return {
    buffer,
    originalName: document.originalName,
    mimeType: document.mimeType,
    fileSize: document.fileSize
  };
};

export const archiveTeacherDocument = async (
  schoolId: string,
  documentId: string,
  archivedById: string
) => {
  const document = await prisma.teacherDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    },
    select: { id: true }
  });

  if (!document) {
    throw new AppError('Teacher document not found.', 404);
  }

  return prisma.teacherDocument.update({
    where: {
      id: document.id
    },
    data: {
      status: 'ARCHIVED',
      archivedAt: new Date(),
      archivedById
    },
    select: {
      id: true,
      status: true,
      archivedAt: true
    }
  });
};
