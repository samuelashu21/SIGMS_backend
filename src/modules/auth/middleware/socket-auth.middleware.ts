
import type { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

import { prisma } from '../../../database/index.js';
import { env } from '../../../config/env.js';

import type {
  SocketAuthenticatedUser
} from '../../notifications/types/socket-events.types.js';

interface AccessTokenPayload extends jwt.JwtPayload {
  sub: string;
  sessionId: string;
  role: string;
  schoolId?: string;
  tokenType: 'access';
}

const extractAccessToken = (socket: Socket): string | null => {
  const authToken = socket.handshake.auth?.accessToken;

  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.trim();
  }

  const authorization =
    socket.handshake.headers.authorization;

  if (
    typeof authorization === 'string' &&
    authorization.startsWith('Bearer ')
  ) {
    return authorization.slice(7).trim();
  }

  return null;
};

export const authenticateSocket = async (
  socket: Socket,
  next: (error?: Error) => void
) => {
  try {
    const token = extractAccessToken(socket);

    if (!token) {
      return next(new Error('Authentication required.'));
    }

    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET,
      {
        algorithms: ['HS256']
      }
    ) as AccessTokenPayload;

    if (
      !decoded.sub ||
      !decoded.sessionId ||
      !decoded.role ||
      decoded.tokenType !== 'access'
    ) {
      return next(new Error('Invalid access token.'));
    }

    const session = await prisma.authSession.findFirst({
      where: {
        id: decoded.sessionId,
        userId: decoded.sub,
        revokedAt: null,
        expiresAt: {
          gt: new Date()
        },
        user: {
          isActive: true,
          deletedAt: null
        }
      },
      select: {
        id: true,
        userId: true,
        schoolId: true,
        user: {
          select: {
            id: true,
            role: true,
            isActive: true
          }
        }
      }
    });

    if (!session || !session.user.isActive) {
      return next(new Error('Session is invalid or expired.'));
    }

    if (
      (session.schoolId ?? undefined) !==
      (decoded.schoolId ?? undefined)
    ) {
      return next(new Error('Invalid school session.'));
    }

    let effectiveRole = session.user.role;

    if (session.schoolId) {
      const membership = await prisma.userSchoolMembership.findFirst({
        where: {
          userId: session.userId,
          schoolId: session.schoolId,
          isActive: true
        },
        select: {
          role: true
        }
      });

      if (!membership) {
        return next(new Error('Active school membership required.'));
      }

      effectiveRole = membership.role;
    }

    // Ensure the role in the access token matches the current database role.
    if (decoded.role !== effectiveRole) {
      return next(
        new Error('User role has changed. Please log in again.')
      );
    }

    const authenticatedUser: SocketAuthenticatedUser = {
      userId: session.userId,
      role: effectiveRole,
      schoolId: session.schoolId ?? '',
      sessionId: session.id
    };

    socket.data.user = authenticatedUser;
    socket.data.authenticated = true;

    return next();
  } catch {
    return next(new Error('Socket authentication failed.'));
  }
};
