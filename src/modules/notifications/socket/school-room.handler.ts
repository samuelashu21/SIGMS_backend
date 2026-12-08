
import type { Socket } from 'socket.io';

import { SOCKET_EVENTS } from '../types/socket-events.types.js';

import {
  joinSchoolRoom,
  leaveSchoolRoom
} from '../services/socket-room.service.js';

export const registerSchoolRoomHandlers = (
  socket: Socket
) => {
  socket.on(SOCKET_EVENTS.JOIN_SCHOOL, async (_payload, callback) => {
    try {
      const result = await joinSchoolRoom(socket);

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
          message: 'Unable to join school room.'
        });
      }
    }
  });

  socket.on(SOCKET_EVENTS.LEAVE_SCHOOL, async (_payload, callback) => {
    try {
      const result = await leaveSchoolRoom(socket);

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
          message: 'Unable to leave school room.'
        });
      }
    }
  });
};
