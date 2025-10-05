import type { FastifyInstance } from 'fastify';
import { authService } from '../services/auth.service.js';
import { registerSchema, loginSchema } from '@carpenters-ranking/shared';
import { authenticate, type AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { env } from '../config.js';

export async function authRoutes(fastify: FastifyInstance) {
  /**
   * POST /api/auth/register
   * Register a new user (customer or company)
   */
  fastify.post('/register', async (request, reply) => {
    const data = registerSchema.parse(request.body);

    const user = await authService.register(data);

    return reply.status(201).send({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  });

  /**
   * POST /api/auth/login
   * Login user and return tokens in HTTP-only cookies
   */
  fastify.post('/login', async (request, reply) => {
    const data = loginSchema.parse(request.body);

    const { user, accessToken, refreshToken } = await authService.login(data);

    // Set HTTP-only cookies
    reply
      .setCookie('access_token', accessToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 15 * 60, // 15 minutes
      })
      .setCookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api/auth/refresh',
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });

    return {
      message: 'Login successful',
      user,
    };
  });

  /**
   * POST /api/auth/refresh
   * Refresh access token using refresh token
   */
  fastify.post('/refresh', async (request, reply) => {
    const refreshToken = request.cookies.refresh_token;

    if (!refreshToken) {
      return reply.status(401).send({
        code: 'NO_REFRESH_TOKEN',
        message: 'Refresh token required',
      });
    }

    try {
      // Verify refresh token
      const payload = authService.verifyRefreshToken(refreshToken);

      // Generate new access token
      const newAccessToken = authService.generateAccessToken({
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      });

      // Set new access token cookie
      reply.setCookie('access_token', newAccessToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 15 * 60, // 15 minutes
      });

      return {
        message: 'Token refreshed successfully',
      };
    } catch (error) {
      return reply.status(401).send({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Invalid or expired refresh token',
      });
    }
  });

  /**
   * POST /api/auth/logout
   * Logout user by clearing cookies
   */
  fastify.post('/logout', async (request, reply) => {
    reply
      .clearCookie('access_token', { path: '/' })
      .clearCookie('refresh_token', { path: '/api/auth/refresh' });

    return {
      message: 'Logout successful',
    };
  });

  /**
   * GET /api/auth/me
   * Get current authenticated user info
   */
  fastify.get(
    '/me',
    { preHandler: authenticate },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({
          code: 'UNAUTHORIZED',
          message: 'Not authenticated',
        });
      }

      const user = await authService.getUserById(request.user.userId);

      return {
        user,
      };
    }
  );
}
