
import type { Socket } from 'socket.io';

import { prisma } from '../../../database/index.js';

import { AppError } from '../../../utils/app-error.js';

export const requireAuthenticatedSocket = (
  socket: Socket
) => {
  const user = socket.data.user;

  if (!user || !socket.data.authenticated) {
    throw new AppError('Socket authentication required.', 401);
  }

  return user;
};

export const authorizeSchoolSocket = async (
  socket: Socket,
  requestedSchoolId: string
) => {
  const user = requireAuthenticatedSocket(socket);

  if (!user.schoolId || user.schoolId !== requestedSchoolId) {
    throw new AppError(
      'You are not authorized to access this school.',
      403
    );
  }

  const membership = await prisma.userSchoolMembership.findFirst({
    where: {
      userId: user.userId,
      schoolId: requestedSchoolId,
      isActive: true,
      user: {
        isActive: true,
        deletedAt: null
      }
    },
    select: {
      id: true,
      role: true
    }
  });

  if (!membership || membership.role !== user.role) {
    throw new AppError(
      'Active school membership is required.',
      403
    );
  }

  return {
    userId: user.userId,
    schoolId: requestedSchoolId,
    role: membership.role
  };
};

export const authorizePrivateUserRoom = async (
  socket: Socket,
  requestedUserId: string
) => {
  const user = requireAuthenticatedSocket(socket);

  if (user.userId !== requestedUserId) {
    throw new AppError(
      'You cannot access another user private room.',
      403
    );
  }

  if (!user.schoolId) {
    throw new AppError(
      'A school-scoped session is required.',
      403
    );
  }

  await authorizeSchoolSocket(socket, user.schoolId);

  return {
    userId: user.userId,
    schoolId: user.schoolId
  };
};
