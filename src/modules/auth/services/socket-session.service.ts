
import { getSocketServer } from '../../../config/socket.js';

import { getSessionRoom } from
  '../../notifications/utils/socket-room.utils.js';

export const disconnectSessionSockets = (
  sessionId: string
) => {
  const io = getSocketServer();

  io.in(getSessionRoom(sessionId)).disconnectSockets(true);
};

export const disconnectUserSockets = async (
  schoolId: string,
  userId: string
) => {
  const io = getSocketServer();

  const room = `school:${schoolId}:user:${userId}`;

  io.in(room).disconnectSockets(true);
};
