
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  storePrivateDocument,
  readPrivateDocument,
  deletePrivateDocument
} from './private-storage.service.js';

import type {
  ReportDocumentType
} from '../../../generated/prisma/client.js';

interface ReportReference {
  reportType: ReportDocumentType;
  reportId: string;
}

const findReport = async (
  schoolId: string,
  reference: ReportReference
) => {
  switch (reference.reportType) {
    case 'REPORT_CARD':
      return prisma.reportCard.findFirst({
        where: {
          id: reference.reportId,
          schoolId
        },
        select: { id: true }
      });

    case 'TRANSCRIPT':
      return prisma.studentAcademicTranscript.findFirst({
        where: {
          id: reference.reportId,
          schoolId
        },
        select: { id: true }
      });

    case 'ATTENDANCE_REPORT':
      return prisma.attendanceReport.findFirst({
        where: {
          id: reference.reportId,
          schoolId
        },
        select: { id: true }
      });

    case 'EXAMINATION_REPORT':
      return prisma.examinationReport.findFirst({
        where: {
          id: reference.reportId,
          schoolId
        },
        select: { id: true }
      });
  }
};

const getReportReferenceData = (
  reference: ReportReference
) => {
  return {
    reportCardId: reference.reportType === 'REPORT_CARD'
      ? reference.reportId
      : null,

    transcriptId: reference.reportType === 'TRANSCRIPT'
      ? reference.reportId
      : null,

    attendanceReportId: reference.reportType === 'ATTENDANCE_REPORT'
      ? reference.reportId
      : null,

    examinationReportId: reference.reportType === 'EXAMINATION_REPORT'
      ? reference.reportId
      : null
  };
};

export const uploadReportDocument = async (
  schoolId: string,
  uploadedById: string,
  reference: ReportReference,
  file: Express.Multer.File
) => {
  const report = await findReport(schoolId, reference);

  if (!report) {
    throw new AppError('Report not found in this school.', 404);
  }

  const stored = await storePrivateDocument(
    file.buffer,
    file.originalname,
    'reports'
  );

  try {
    return await prisma.reportDocument.create({
      data: {
        schoolId,
        reportType: reference.reportType,
        ...getReportReferenceData(reference),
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
        reportType: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        uploadedById: true,
        createdAt: true
      }
    });
  } catch (error) {
    await deletePrivateDocument(stored.storagePath);
    throw error;
  }
};

export const listReportDocuments = async (
  schoolId: string,
  reference: ReportReference
) => {
  const report = await findReport(schoolId, reference);

  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  return prisma.reportDocument.findMany({
    where: {
      schoolId,
      reportType: reference.reportType,
      ...getReportReferenceData(reference)
    },
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      reportType: true,
      originalName: true,
      mimeType: true,
      fileSize: true,
      createdAt: true
    }
  });
};

export const getReportDocumentForDownload = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.reportDocument.findFirst({
    where: {
      id: documentId,
      schoolId
    }
  });

  if (!document) {
    throw new AppError('Report document not found.', 404);
  }

  const buffer = await readPrivateDocument(document.storagePath);

  return {
    buffer,
    originalName: document.originalName,
    mimeType: document.mimeType,
    fileSize: document.fileSize
  };
};
