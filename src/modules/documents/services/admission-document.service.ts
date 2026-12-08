
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  storePrivateDocument,
  readPrivateDocument,
  deletePrivateDocument
} from './private-storage.service.js';

import type {
  AdmissionDocumentType
} from '../../../generated/prisma/client.js';
/**
 * Upload an admission document.
 */
export const uploadAdmissionDocument = async (
  schoolId: string,
  applicationId: string,
  uploadedById: string,
  file: Express.Multer.File,
  documentType: AdmissionDocumentType
) => {
  // 1. Validate admission application
  const application = await prisma.admissionApplication.findFirst({
    where: {
      id: applicationId,
      schoolId,
      status: {
        notIn: ['REJECTED', 'WITHDRAWN']
      }
    },
    select: {
      id: true
    }
  });

  if (!application) {
    throw new AppError(
      'Admission application not found or unavailable.',
      404
    );
  }

  // 2. Store document privately
  const stored = await storePrivateDocument(
    file.buffer,
    file.originalname,
    'admissions'
  );

  try {
    // 3. Create database record
    return await prisma.admissionDocument.create({
      data: {
        schoolId,
        applicationId,
        documentType,
        originalFilename: stored.originalName,
        storedFilename: stored.storedName,
        mimeType: stored.mimeType,
        sizeBytes: stored.size,
        storagePath: stored.storagePath,
        uploadedById
      },
      select: {
        id: true,
        applicationId: true,
        documentType: true,
        originalFilename: true,
        mimeType: true,
        sizeBytes: true,
        uploadedById: true,
        createdAt: true
      }
    });
  } catch (error) {
    // Remove stored file if database creation fails
    await deletePrivateDocument(stored.storagePath);
    throw error;
  }
};

/**
 * List admission documents.
 */
export const listAdmissionDocuments = async (
  schoolId: string,
  applicationId: string
) => {
  const application = await prisma.admissionApplication.findFirst({
    where: {
      id: applicationId,
      schoolId
    },
    select: {
      id: true
    }
  });

  if (!application) {
    throw new AppError(
      'Admission application not found.',
      404
    );
  }

  return prisma.admissionDocument.findMany({
    where: {
      schoolId,
      applicationId
    },
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      applicationId: true,
      documentType: true,
      originalFilename: true,
      mimeType: true,
      sizeBytes: true,
      uploadedById: true,
      createdAt: true
    }
  });
};

/**
 * Download an admission document.
 */
export const downloadAdmissionDocument = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.admissionDocument.findFirst({
    where: {
      id: documentId,
      schoolId
    }
  });

  if (!document) {
    throw new AppError(
      'Admission document not found.',
      404
    );
  }

  const buffer = await readPrivateDocument(
    document.storagePath
  );

  return {
    buffer,
    originalName: document.originalFilename,
    mimeType: document.mimeType,
    fileSize: document.sizeBytes
  };
};

/**
 * Delete an admission document.
 */
export const deleteAdmissionDocument = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.admissionDocument.findFirst({
    where: {
      id: documentId,
      schoolId
    }
  });

  if (!document) {
    throw new AppError(
      'Admission document not found.',
      404
    );
  }

  // Delete database record
  await prisma.admissionDocument.delete({
    where: {
      id: document.id
    }
  });

  // Delete private storage file
  await deletePrivateDocument(
    document.storagePath
  );

  return {
    id: document.id,
    deleted: true
  };
};
