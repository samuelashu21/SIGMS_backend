
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import {
  authorizeDocumentAccess
} from './document-access.service.js';

import type {
  DocumentCategory
} from '../types/document-permission.types.js';

interface DownloadAuthorizationInput {
  schoolId: string;
  documentId: string;
  userId: string;
  role: string;
}

const STAFF_ROLES = [
  'SCHOOL_ADMIN',
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'REGISTRAR'
];

const getReportStudentId = async (
  schoolId: string,
  documentId: string
) => {
  const document = await prisma.reportDocument.findFirst({
    where: {
      id: documentId,
      schoolId
    },
    include: {
      reportCard: {
        select: { studentId: true, status: true }
      },
      transcript: {
        select: { studentId: true, status: true }
      },
      attendanceReport: {
        select: { studentId: true, status: true }
      },
      examinationReport: {
        select: { studentId: true, status: true }
      }
    }
  });

  if (!document) {
    throw new AppError('Report document not found.', 404);
  }

  let studentId: string | null = null;
  let published = false;

  if (document.reportCard) {
    studentId = document.reportCard.studentId;
    published = document.reportCard.status === 'PUBLISHED';
  } else if (document.transcript) {
    studentId = document.transcript.studentId;
    published = document.transcript.status === 'PUBLISHED';
  } else if (document.attendanceReport) {
    studentId = document.attendanceReport.studentId;
    published = document.attendanceReport.status === 'PUBLISHED';
  } else if (document.examinationReport) {
    studentId = document.examinationReport.studentId;
    published = document.examinationReport.status === 'PUBLISHED';
  }

  if (!studentId || !published) {
    throw new AppError('This report is not available for download.', 403);
  }

  return {
    studentId,
    reportType: document.reportType
  };
};

const authorizeReportDownload = async (
  input: DownloadAuthorizationInput
) => {
  const { schoolId, documentId, userId, role } = input;

  if (STAFF_ROLES.includes(role)) {
    await authorizeDocumentAccess({
      schoolId,
      userId,
      role,
      category: 'REPORT',
      action: 'DOWNLOAD',
      resourceId: documentId
    });

    return;
  }

  const report = await getReportStudentId(schoolId, documentId);

  if (role === 'STUDENT') {
    const link = await prisma.studentAccountLink.findFirst({
      where: {
        schoolId,
        studentId: report.studentId,
        userId,
        isActive: true
      },
      select: { id: true }
    });

    if (!link) {
      throw new AppError('You cannot access this report.', 403);
    }

    return;
  }

  if (role === 'PARENT') {
    const permissionField = {
      REPORT_CARD: 'canViewReportCards',
      TRANSCRIPT: 'canViewAcademicRecords',
      ATTENDANCE_REPORT: 'canViewAttendance',
      EXAMINATION_REPORT: 'canViewExamResults'
    }[report.reportType];

    const relationship = await prisma.studentGuardianRelationship.findFirst({
      where: {
        schoolId,
        studentId: report.studentId,
        status: 'VERIFIED',
        guardian: {
          userId,
          isActive: true
        },
        permission: {
          is: {
            [permissionField]: true
          }
        }
      },
      select: { id: true }
    });

    if (!relationship) {
      throw new AppError('You do not have permission to access this report.', 403);
    }

    return;
  }

  throw new AppError('You are not authorized to download this report.', 403);
};

export const authorizeDocumentDownload = async (
  input: DownloadAuthorizationInput & {
    category: DocumentCategory;
  }
) => {
  if (input.category === 'REPORT') {
    return authorizeReportDownload(input);
  }

  return authorizeDocumentAccess({
    schoolId: input.schoolId,
    userId: input.userId,
    role: input.role,
    category: input.category,
    action: 'DOWNLOAD',
    resourceId: input.documentId
  });
};
