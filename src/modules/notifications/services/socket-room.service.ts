
import type { Socket } from 'socket.io';

import { AppError } from '../../../utils/app-error.js';

import {
  authorizeSchoolSocket
} from '../../auth/services/socket-authorization.service.js';

import {
  getSchoolRoom,
  getUserRoom
} from '../utils/socket-room.utils.js';

export const joinSchoolRoom = async (socket: Socket) => {
  const user = socket.data.user;

  if (!user || !socket.data.authenticated || !user.schoolId) {
    throw new AppError('Authenticated school session required.', 403);
  }

  await authorizeSchoolSocket(socket, user.schoolId);

  const room = getSchoolRoom(user.schoolId);

  await socket.join(room);

  return {
    room,
    schoolId: user.schoolId
  };
};

export const leaveSchoolRoom = async (socket: Socket) => {
  const user = socket.data.user;

  if (!user || !socket.data.authenticated) {
    throw new AppError('Socket authentication required.', 401);
  }

  if (!user.schoolId) {
    throw new AppError('A school-scoped session is required.', 403);
  }

  const room = getSchoolRoom(user.schoolId);

  await socket.leave(room);

  return {
    room,
    schoolId: user.schoolId
  };
};

export const joinAuthenticatedUserRoom = async (
  socket: Socket
) => {
  const user = socket.data.user;

  if (!user || !socket.data.authenticated || !user.schoolId) {
    throw new AppError('Authenticated school session required.', 403);
  }

  await authorizeSchoolSocket(socket, user.schoolId);

  const room = getUserRoom(user.schoolId, user.userId);

  await socket.join(room);

  return { room };
};
