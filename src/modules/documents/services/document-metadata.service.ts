
import { prisma } from '../../../database/index.js';
import { AppError } from '../../../utils/app-error.js';

import type { Prisma } from '../../../generated/prisma/client.js';

import type {
  DocumentCategory
} from '../types/document-permission.types.js';

interface UpdateMetadataInput {
  title?: string;
  description?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
}

const toJson = (
  value: Record<string, string | number | boolean | null> | undefined
): Prisma.InputJsonValue | undefined => {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
};

export const getDocumentMetadata = async (
  schoolId: string,
  category: DocumentCategory,
  documentId: string
) => {
  switch (category) {
    case 'STUDENT':
      return prisma.studentDocument.findFirst({
        where: { id: documentId, schoolId },
        select: {
          id: true,
          documentType: true,
          title: true,
          description: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          status: true,
          metadata: true,
          version: true,
          createdAt: true,
          updatedAt: true
        }
      });

    case 'TEACHER':
      return prisma.teacherDocument.findFirst({
        where: { id: documentId, schoolId },
        select: {
          id: true,
          documentType: true,
          title: true,
          description: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          status: true,
          metadata: true,
          version: true,
          createdAt: true,
          updatedAt: true
        }
      });

    case 'ADMISSION':
      return prisma.admissionDocument.findFirst({
        where: { id: documentId, schoolId },
        select: {
          id: true,
          originalName: true,
          mimeType: true,
          size: true,
          metadata: true,
          version: true,
          createdAt: true
        }
      });

    case 'REPORT':
      return prisma.reportDocument.findFirst({
        where: { id: documentId, schoolId },
        select: {
          id: true,
          reportType: true,
          title: true,
          description: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          metadata: true,
          version: true,
          createdAt: true,
          updatedAt: true
        }
      });
  }
};

export const updateDocumentMetadata = async (
  schoolId: string,
  category: DocumentCategory,
  documentId: string,
  input: UpdateMetadataInput
) => {
  const metadata = toJson(input.metadata);

  switch (category) {
    case 'STUDENT': {
      const existing = await prisma.studentDocument.findFirst({
        where: {
          id: documentId,
          schoolId,
          status: { not: 'DELETED' }
        },
        select: { id: true }
      });

      if (!existing) {
        throw new AppError('Student document not found.', 404);
      }

      return prisma.studentDocument.update({
        where: { id: existing.id },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.description !== undefined && {
            description: input.description
          }),
          ...(metadata !== undefined && { metadata }),
          version: { increment: 1 }
        },
        select: {
          id: true,
          title: true,
          description: true,
          metadata: true,
          version: true,
          updatedAt: true
        }
      });
    }

    case 'TEACHER': {
      const existing = await prisma.teacherDocument.findFirst({
        where: {
          id: documentId,
          schoolId,
          status: { not: 'DELETED' }
        },
        select: { id: true }
      });

      if (!existing) {
        throw new AppError('Teacher document not found.', 404);
      }

      return prisma.teacherDocument.update({
        where: { id: existing.id },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.description !== undefined && {
            description: input.description
          }),
          ...(metadata !== undefined && { metadata }),
          version: { increment: 1 }
        },
        select: {
          id: true,
          title: true,
          description: true,
          metadata: true,
          version: true,
          updatedAt: true
        }
      });
    }

    case 'ADMISSION': {
      if (input.title !== undefined || input.description !== undefined) {
        throw new AppError(
          'Admission document title and description are managed by its admission record.',
          400
        );
      }

      const existing = await prisma.admissionDocument.findFirst({
        where: {
          id: documentId,
          schoolId
        },
        select: { id: true }
      });

      if (!existing) {
        throw new AppError('Admission document not found.', 404);
      }

      return prisma.admissionDocument.update({
        where: { id: existing.id },
        data: {
          ...(metadata !== undefined && { metadata }),
          version: { increment: 1 }
        },
        select: {
          id: true,
          metadata: true,
          version: true
        }
      });
    }

    case 'REPORT': {
      const existing = await prisma.reportDocument.findFirst({
        where: {
          id: documentId,
          schoolId
        },
        select: { id: true }
      });

      if (!existing) {
        throw new AppError('Report document not found.', 404);
      }

      return prisma.reportDocument.update({
        where: { id: existing.id },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.description !== undefined && {
            description: input.description
          }),
          ...(metadata !== undefined && { metadata }),
          version: { increment: 1 }
        },
        select: {
          id: true,
          title: true,
          description: true,
          metadata: true,
          version: true,
          updatedAt: true
        }
      });
    }
  }
};
