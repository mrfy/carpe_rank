import type { FastifyPluginAsync } from 'fastify';
import {
  authenticate,
  requireAdmin,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { adminService } from '../services/admin.service.js';
import { z } from 'zod';
import { Role } from '@carpenters-ranking/shared';

const getUsersQuerySchema = z.object({
  role: z.enum([Role.CUSTOMER, Role.COMPANY, Role.ADMIN]).optional(),
});

export const adminRoutes: FastifyPluginAsync = async fastify => {
  // Get platform statistics
  fastify.get(
    '/stats',
    { preHandler: [authenticate, requireAdmin] },
    async (_request: AuthenticatedRequest, reply) => {
      const stats = await adminService.getPlatformStats();
      return reply.send({ data: stats });
    }
  );

  // Get all users with optional role filter
  fastify.get(
    '/users',
    { preHandler: [authenticate, requireAdmin] },
    async (request: AuthenticatedRequest, reply) => {
      const query = getUsersQuerySchema.parse(request.query);
      const users = await adminService.getAllUsers(query);
      return reply.send({ data: users });
    }
  );

  // Get user by ID
  fastify.get(
    '/users/:userId',
    { preHandler: [authenticate, requireAdmin] },
    async (request: AuthenticatedRequest, reply) => {
      const { userId } = request.params as { userId: string };
      const user = await adminService.getUserById(userId);

      if (!user) {
        return reply.status(404).send({
          code: 'USER_NOT_FOUND',
          message: 'User not found',
        });
      }

      return reply.send({ data: user });
    }
  );

  // Delete user (deactivate)
  fastify.delete(
    '/users/:userId',
    { preHandler: [authenticate, requireAdmin] },
    async (request: AuthenticatedRequest, reply) => {
      const { userId } = request.params as { userId: string };

      // Prevent admin from deleting themselves
      if (request.user!.userId === userId) {
        return reply.status(400).send({
          code: 'CANNOT_DELETE_SELF',
          message: 'Cannot delete your own account',
        });
      }

      await adminService.deleteUser(userId);
      return reply.status(204).send();
    }
  );
};
