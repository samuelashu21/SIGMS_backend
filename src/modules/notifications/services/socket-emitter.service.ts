
import { getSocketServer } from '../../../config/socket.js';

import {
  getSchoolRoom,
  getUserRoom
} from '../utils/socket-room.utils.js';

export const emitToSchool = (
  schoolId: string,
  event: string,
  payload: unknown
) => {
  const io = getSocketServer();

  io.to(getSchoolRoom(schoolId)).emit(event, payload);
};

export const emitToUser = (
  schoolId: string,
  userId: string,
  event: string,
  payload: unknown
) => {
  const io = getSocketServer();

  io.to(getUserRoom(schoolId, userId)).emit(event, payload);
};
