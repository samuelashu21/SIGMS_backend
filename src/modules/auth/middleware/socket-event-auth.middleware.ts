
import type { Socket } from 'socket.io';

import { prisma } from '../../../database/index.js';

export const authorizeSocketEvents = (socket: Socket) => {
  socket.use((packet, next) => {
    void (async () => {
      try {
        const user = socket.data.user;

        if (!user || !socket.data.authenticated) {
          throw new Error('Authentication required.');
        }

        const session = await prisma.authSession.findFirst({
          where: {
            id: user.sessionId,
            userId: user.userId,
            revokedAt: null,
            expiresAt: { gt: new Date() },
            user: {
              isActive: true,
              deletedAt: null
            }
          },
          select: {
            id: true,
            schoolId: true,
            user: {
              select: {
                role: true
              }
            }
          }
        });

        if (!session) {
          socket.data.authenticated = false;
          socket.disconnect(true);
          throw new Error('Session expired or revoked.');
        }

        if ((session.schoolId ?? '') !== user.schoolId) {
          socket.data.authenticated = false;
          socket.disconnect(true);
          throw new Error('Socket school context is no longer valid.');
        }

        if (session.schoolId) {
          const membership = await prisma.userSchoolMembership.findFirst({
            where: {
              userId: user.userId,
              schoolId: session.schoolId,
              isActive: true
            },
            select: {
              role: true
            }
          });

          if (!membership || membership.role !== user.role) {
            socket.data.authenticated = false;
            socket.disconnect(true);
            throw new Error('School authorization has changed.');
          }
        } else if (session.user.role !== user.role) {
          socket.data.authenticated = false;
          socket.disconnect(true);
          throw new Error('User authorization has changed.');
        }

        next();
      } catch (error) {
        next(
          error instanceof Error
            ? error
            : new Error('Socket event authorization failed.')
        );
      }
    })();
  });
};
