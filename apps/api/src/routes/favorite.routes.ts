import type { FastifyPluginAsync } from 'fastify';
import {
  authenticate,
  requireCustomer,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { favoriteService } from '../services/favorite.service.js';
import { z } from 'zod';

const addFavoriteSchema = z.object({
  companyId: z.string().uuid(),
});

export const favoriteRoutes: FastifyPluginAsync = async fastify => {
  // Get all favorites for logged-in customer
  fastify.get(
    '/',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      const customerId = request.user!.customer!.id;
      const favorites = await favoriteService.getFavorites(customerId);
      return reply.send({ data: favorites });
    }
  );

  // Add a company to favorites
  fastify.post(
    '/',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      const body = addFavoriteSchema.parse(request.body);
      const customerId = request.user!.customer!.id;

      const favorite = await favoriteService.addFavorite(customerId, body.companyId);
      return reply.status(201).send({ data: favorite });
    }
  );

  // Remove a company from favorites
  fastify.delete(
    '/:companyId',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      const { companyId } = request.params as { companyId: string };
      const customerId = request.user!.customer!.id;

      await favoriteService.removeFavorite(customerId, companyId);
      return reply.status(204).send();
    }
  );

  // Check if a company is favorited
  fastify.get(
    '/:companyId/check',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      const { companyId } = request.params as { companyId: string };
      const customerId = request.user!.customer!.id;

      const isFavorited = await favoriteService.isFavorited(customerId, companyId);
      return reply.send({ isFavorited });
    }
  );
};
