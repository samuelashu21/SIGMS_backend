
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  storePrivateDocument,
  readPrivateDocument,
  deletePrivateDocument
} from './private-storage.service.js';

import type {
  StudentDocumentType
} from '../../../generated/prisma/client.js';

interface CreateStudentDocumentInput {
  studentId: string;
  documentType: StudentDocumentType;
  title: string;
  description?: string;
}

export const createStudentDocument = async (
  schoolId: string,
  uploadedById: string,
  input: CreateStudentDocumentInput,
  file: Express.Multer.File
) => {
  const student = await prisma.student.findFirst({
    where: {
      id: input.studentId,
      schoolId,
      isActive: true
    },
    select: {
      id: true
    }
  });

  if (!student) {
    throw new AppError('Student not found in this school.', 404);
  }

  const stored = await storePrivateDocument(
    file.buffer,
    file.originalname,
    'students'
  );

  try {
    return await prisma.studentDocument.create({
      data: {
        schoolId,
        studentId: student.id,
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
        studentId: true,
        documentType: true,
        title: true,
        description: true,
        originalName: true,
        mimeType: true,
        extension: true,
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

export const getStudentDocument = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.studentDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    },
    select: {
      id: true,
      studentId: true,
      documentType: true,
      title: true,
      description: true,
      originalName: true,
      mimeType: true,
      extension: true,
      fileSize: true,
      status: true,
      uploadedById: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!document) {
    throw new AppError('Student document not found.', 404);
  }

  return document;
};

export const getStudentDocuments = async (
  schoolId: string,
  filters: {
    studentId?: string;
    documentType?: StudentDocumentType;
    status: 'ACTIVE' | 'ARCHIVED' | 'DELETED';
    page: number;
    limit: number;
  }
) => {
  const where = {
    schoolId,
    ...(filters.studentId && {
      studentId: filters.studentId
    }),
    ...(filters.documentType && {
      documentType: filters.documentType
    }),
    status: filters.status
  };

  const [documents, total] = await prisma.$transaction([
    prisma.studentDocument.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
      select: {
        id: true,
        studentId: true,
        documentType: true,
        title: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        status: true,
        createdAt: true
      }
    }),
    prisma.studentDocument.count({ where })
  ]);

  return {
    documents,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
};

export const downloadStudentDocument = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.studentDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    }
  });

  if (!document) {
    throw new AppError('Student document not found.', 404);
  }

  const buffer = await readPrivateDocument(document.storagePath);

  return {
    buffer,
    originalName: document.originalName,
    mimeType: document.mimeType,
    fileSize: document.fileSize
  };
};

export const updateStudentDocument = async (
  schoolId: string,
  documentId: string,
  input: {
    title?: string;
    description?: string | null;
    documentType?: StudentDocumentType;
  }
) => {
  const existing = await prisma.studentDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    },
    select: { id: true }
  });

  if (!existing) {
    throw new AppError('Student document not found.', 404);
  }

  return prisma.studentDocument.update({
    where: { id: existing.id },
    data: input,
    select: {
      id: true,
      studentId: true,
      documentType: true,
      title: true,
      description: true,
      originalName: true,
      mimeType: true,
      fileSize: true,
      updatedAt: true
    }
  });
};

export const archiveStudentDocument = async (
  schoolId: string,
  documentId: string,
  archivedById: string
) => {
  const existing = await prisma.studentDocument.findFirst({
    where: {
      id: documentId,
      schoolId,
      status: 'ACTIVE'
    },
    select: { id: true }
  });

  if (!existing) {
    throw new AppError('Student document not found.', 404);
  }

  return prisma.studentDocument.update({
    where: { id: existing.id },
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
