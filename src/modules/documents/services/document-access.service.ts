
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import type {
  DocumentAccessContext
} from '../types/document-permission.types.js';

const SCHOOL_DOCUMENT_MANAGERS = [
  'SCHOOL_ADMIN',
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'REGISTRAR'
];

const ensureSchoolMembership = async (
  schoolId: string,
  userId: string,
  role: string
) => {
  const membership = await prisma.userSchoolMembership.findFirst({
    where: {
      schoolId,
      userId,
      isActive: true,
      role: role as never,
      user: {
        isActive: true,
        deletedAt: null
      }
    },
    select: {
      id: true
    }
  });

  if (!membership) {
    throw new AppError('Active school membership required.', 403);
  }
};

const authorizeStudentDocument = async (
  context: DocumentAccessContext
) => {
  const { schoolId, userId, role, resourceId, action } = context;

  if (!resourceId) {
    throw new AppError('Student document identifier required.', 400);
  }

  const document = await prisma.studentDocument.findFirst({
    where: {
      id: resourceId,
      schoolId,
      status: action === 'VIEW' || action === 'DOWNLOAD'
        ? 'ACTIVE'
        : { not: 'DELETED' }
    },
    select: {
      id: true,
      studentId: true
    }
  });

  if (!document) {
    throw new AppError('Student document not found.', 404);
  }

  if (SCHOOL_DOCUMENT_MANAGERS.includes(role)) {
    await ensureSchoolMembership(schoolId, userId, role);
    return document;
  }

  if (role === 'STUDENT' && action === 'VIEW' || role === 'STUDENT' && action === 'DOWNLOAD') {
    const link = await prisma.studentAccountLink.findFirst({
      where: {
        schoolId,
        studentId: document.studentId,
        userId,
        isActive: true
      },
      select: { id: true }
    });

    if (link) {
      return document;
    }
  }

  if (role === 'PARENT' && (action === 'VIEW' || action === 'DOWNLOAD')) {
    const relationship = await prisma.studentGuardianRelationship.findFirst({
      where: {
        schoolId,
        studentId: document.studentId,
        status: 'VERIFIED',
        guardian: {
          userId,
          isActive: true
        },
        permission: {
          is: {
            canViewStudentDocuments: true
          }
        }
      },
      select: {
        id: true
      }
    });

    if (relationship) {
      return document;
    }
  }

  throw new AppError('You are not authorized to access this student document.', 403);
};

const authorizeTeacherDocument = async (
  context: DocumentAccessContext
) => {
  const { schoolId, userId, role, resourceId, action } = context;

  if (!resourceId) {
    throw new AppError('Teacher document identifier required.', 400);
  }

  const document = await prisma.teacherDocument.findFirst({
    where: {
      id: resourceId,
      schoolId,
      status: action === 'VIEW' || action === 'DOWNLOAD'
        ? 'ACTIVE'
        : { not: 'DELETED' }
    },
    select: {
      id: true,
      teacher: {
        select: {
          userId: true
        }
      }
    }
  });

  if (!document) {
    throw new AppError('Teacher document not found.', 404);
  }

  if (SCHOOL_DOCUMENT_MANAGERS.includes(role)) {
    await ensureSchoolMembership(schoolId, userId, role);
    return document;
  }

  if (
    role === 'TEACHER' &&
    document.teacher.userId === userId &&
    (action === 'VIEW' || action === 'DOWNLOAD')
  ) {
    await ensureSchoolMembership(schoolId, userId, role);
    return document;
  }

  throw new AppError('You are not authorized to access this teacher document.', 403);
};

const authorizeAdmissionDocument = async (
  context: DocumentAccessContext
) => {
  const { schoolId, userId, role, resourceId } = context;

  if (!resourceId) {
    throw new AppError('Admission document identifier required.', 400);
  }

  if (!SCHOOL_DOCUMENT_MANAGERS.includes(role)) {
    throw new AppError('You are not authorized to access admission documents.', 403);
  }

  await ensureSchoolMembership(schoolId, userId, role);

  const document = await prisma.admissionDocument.findFirst({
    where: {
      id: resourceId,
      schoolId
    },
    select: {
      id: true
    }
  });

  if (!document) {
    throw new AppError('Admission document not found.', 404);
  }

  return document;
};

export const authorizeDocumentAccess = async (
  context: DocumentAccessContext
) => {
  switch (context.category) {
    case 'STUDENT':
      return authorizeStudentDocument(context);

    case 'TEACHER':
      return authorizeTeacherDocument(context);

    case 'ADMISSION':
      return authorizeAdmissionDocument(context);

    case 'REPORT':
      if (!SCHOOL_DOCUMENT_MANAGERS.includes(context.role)) {
        throw new AppError(
          'Report document access must be authorized by the report access policy.',
          403
        );
      }

      await ensureSchoolMembership(
        context.schoolId,
        context.userId,
        context.role
      );

      return true;
  }
};
