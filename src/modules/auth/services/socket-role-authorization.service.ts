
import type { Socket } from 'socket.io';

import { AppError } from '../../../utils/app-error.js';

import { requireAuthenticatedSocket } from
  './socket-authorization.service.js';

type AuthorizedRole =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'PRINCIPAL'
  | 'VICE_PRINCIPAL'
  | 'REGISTRAR'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT';

export const requireSocketRoles = (
  socket: Socket,
  allowedRoles: AuthorizedRole[]
) => {
  const user = requireAuthenticatedSocket(socket);

  if (!allowedRoles.includes(user.role as AuthorizedRole)) {
    throw new AppError(
      'You are not authorized to perform this socket action.',
      403
    );
  }

  return user;
};

export const requireSchoolManagementSocket = (
  socket: Socket
) => {
  return requireSocketRoles(socket, [
    'SCHOOL_ADMIN',
    'PRINCIPAL',
    'VICE_PRINCIPAL'
  ]);
};
