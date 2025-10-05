import type { FastifyRequest, FastifyReply } from 'fastify';
import { authService } from '../services/auth.service.js';

export interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    userId: string;
    email: string;
    role: 'customer' | 'company' | 'admin';
  };
}

/**
 * Middleware to verify JWT access token from cookies
 */
export async function authenticate(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    // Get token from cookie
    const token = request.cookies.access_token;

    if (!token) {
      return reply.status(401).send({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    // Verify token
    const payload = authService.verifyAccessToken(token);

    // Attach user to request
    request.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
  } catch (error) {
    return reply.status(401).send({
      code: 'INVALID_TOKEN',
      message: 'Invalid or expired token',
    });
  }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(...roles: Array<'customer' | 'company' | 'admin'>) {
  return async (request: AuthenticatedRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!roles.includes(request.user.role)) {
      return reply.status(403).send({
        code: 'FORBIDDEN',
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
  };
}

/**
 * Middleware to check if user is a customer
 */
export async function requireCustomer(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  return requireRole('customer')(request, reply);
}

/**
 * Middleware to check if user is a company
 */
export async function requireCompany(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  return requireRole('company')(request, reply);
}

/**
 * Middleware to check if user is an admin
 */
export async function requireAdmin(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  return requireRole('admin')(request, reply);
}

/**
 * Optional authentication - doesn't fail if no token
 */
export async function optionalAuth(
  request: AuthenticatedRequest,
  reply: FastifyReply
) {
  try {
    const token = request.cookies.access_token;

    if (token) {
      const payload = authService.verifyAccessToken(token);
      request.user = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      };
    }
  } catch {
    // Ignore errors, user remains unauthenticated
  }
}
