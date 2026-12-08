
import { Server as HttpServer } from 'node:http';
import {
  Server,
  type Socket
} from 'socket.io';

import { env } from './env.js';

import { authenticateSocket } from
  '../modules/auth/middleware/socket-auth.middleware.js';

import { authorizeSocketEvents } from
  '../modules/auth/middleware/socket-event-auth.middleware.js';

import { SOCKET_EVENTS } from
  '../modules/notifications/types/socket-events.types.js';

import { registerSchoolRoomHandlers } from
  '../modules/notifications/socket/school-room.handler.js';

import { registerUserRoomHandlers } from
  '../modules/notifications/socket/user-room.handler.js';

import {
  joinAuthenticatedUserRoom
} from '../modules/notifications/services/socket-room.service.js';

import { getSessionRoom } from
  '../modules/notifications/utils/socket-room.utils.js';

let io: Server | null = null;

export const initializeSocketServer = (
  httpServer: HttpServer
): Server => {
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    cors: {
      origin: env.WEB_URL,
      credentials: true,
      methods: ['GET', 'POST']
    },

    transports: ['websocket', 'polling'],

    pingInterval: 25000,
    pingTimeout: 20000,

    maxHttpBufferSize: 1e6,

    connectTimeout: 10000,

    serveClient: false
  });

  // Authenticate every incoming socket connection.
  io.use(authenticateSocket);

  // Handle authenticated socket connections.
  io.on('connection', async (socket: Socket) => {
    const user = socket.data.user;

    if (!user || !socket.data.authenticated) {
      socket.disconnect(true);
      return;
    }

    // Authorize socket events before registering client event handlers.
    authorizeSocketEvents(socket);

    // Automatically join the authenticated session room.
    await socket.join(getSessionRoom(user.sessionId));

    // Automatically join the authenticated user's private room.
    // Complete room joining before notifying the client.
    if (user.schoolId) {
      await joinAuthenticatedUserRoom(socket);
    }

    // Register school room handlers for authenticated users.
    registerSchoolRoomHandlers(socket);

    // Register private user room handlers.
    registerUserRoomHandlers(socket);

    // Notify the client that the connection is authenticated.
    socket.emit(SOCKET_EVENTS.CONNECTED, {
      authenticated: true,
      userId: user.userId,
      role: user.role,
      schoolId: user.schoolId || null
    });

    console.info(
      `Authenticated socket connected: ${socket.id}`
    );

    socket.on('disconnect', (reason) => {
      console.info(
        `Socket disconnected: ${socket.id}. Reason: ${reason}`
      );
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};

export const getSocketServer = (): Server => {
  if (!io) {
    throw new Error(
      'Socket.IO server has not been initialized.'
    );
  }

  return io;
};

export const closeSocketServer = async (): Promise<void> => {
  if (!io) {
    return;
  }

  const currentServer = io;
  io = null;

  await new Promise<void>((resolve) => {
    currentServer.close(() => resolve());
  });
};
