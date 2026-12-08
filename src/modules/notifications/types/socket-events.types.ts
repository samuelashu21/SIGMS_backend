
export const SOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',

  CONNECTED: 'socket:connected',
  CONNECTION_ERROR: 'socket:error',

  JOIN_SCHOOL: 'school:join',
  LEAVE_SCHOOL: 'school:leave',

  JOIN_USER: 'user:join',
  LEAVE_USER: 'user:leave',

  NEW_NOTIFICATION: 'notification:new',
  NOTIFICATION_READ: 'notification:read',
  NOTIFICATION_UPDATED: 'notification:updated',

  NEW_ANNOUNCEMENT: 'announcement:new',
  ANNOUNCEMENT_UPDATED: 'announcement:updated'
} as const;

export type SocketEventName =
  typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS];

export interface SocketAuthenticatedUser {
  userId: string;
  role: string;
  schoolId: string;
  sessionId: string;
}
