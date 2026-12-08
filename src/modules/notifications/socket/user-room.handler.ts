
import type { Socket } from 'socket.io';

import { SOCKET_EVENTS } from '../types/socket-events.types.js';

import {
  joinAuthenticatedUserRoom
} from '../services/socket-room.service.js';

import {
  getUserRoom
} from '../utils/socket-room.utils.js';

export const registerUserRoomHandlers = (socket: Socket) => {
  socket.on(SOCKET_EVENTS.JOIN_USER, async (_payload, callback) => {
    try {
      const result = await joinAuthenticatedUserRoom(socket);

      if (typeof callback === 'function') {
        callback({
          success: true,
          data: result
        });
      }
    } catch {
      if (typeof callback === 'function') {
        callback({
          success: false,
          message: 'Unable to join user room.'
        });
      }
    }
  });

  socket.on(SOCKET_EVENTS.LEAVE_USER, async (_payload, callback) => {
    try {
      const user = socket.data.user;

      if (!user || !socket.data.authenticated || !user.schoolId) {
        throw new Error('Authenticated school session required.');
      }

      const room = getUserRoom(user.schoolId, user.userId);

      await socket.leave(room);

      if (typeof callback === 'function') {
        callback({
          success: true,
          data: { room }
        });
      }
    } catch {
      if (typeof callback === 'function') {
        callback({
          success: false,
          message: 'Unable to leave user room.'
        });
      }
    }
  });
};
