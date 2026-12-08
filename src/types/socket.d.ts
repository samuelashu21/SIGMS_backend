
import type { SocketAuthenticatedUser } from
  '../modules/notifications/types/socket-events.types.js';

declare module 'socket.io' {
  interface SocketData {
    user?: SocketAuthenticatedUser;
    authenticated: boolean;
  }
}
