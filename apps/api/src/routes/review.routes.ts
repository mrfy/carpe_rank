import type { FastifyInstance } from 'fastify';
import { reviewService } from '../services/review.service.js';
import { createReviewSchema, listReviewsSchema } from '@carpenters-ranking/shared';
import {
  authenticate,
  requireCustomer,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { customers } from '../db/schema.js';
import { db } from '../db/index.js';
import { eq } from 'drizzle-orm';

export async function reviewRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/reviews
   * List reviews with filters
   */
  fastify.get('/', async (request, _reply) => {
    const query = listReviewsSchema.parse(request.query);

    const result = await reviewService.listReviews(query);

    return result;
  });

  /**
   * GET /api/reviews/:id
   * Get review by ID
   */
  fastify.get('/:id', async (request, _reply) => {
    const { id } = request.params as { id: string };

    const review = await reviewService.getReviewById(id);

    return { review };
  });

  /**
   * GET /api/companies/:companyId/reviews
   * Get reviews for a company
   */
  fastify.get('/companies/:companyId', async (request, _reply) => {
    const { companyId } = request.params as { companyId: string };
    const query = listReviewsSchema.parse({ ...(request.query ?? {}), companyId });

    const result = await reviewService.listReviews(query);

    return result;
  });

  /**
   * GET /api/companies/:companyId/reviews/stats
   * Get review stats for a company
   */
  fastify.get('/companies/:companyId/stats', async (request, _reply) => {
    const { companyId } = request.params as { companyId: string };

    const stats = await reviewService.getCompanyReviewStats(companyId);

    return { stats };
  });

  /**
   * POST /api/companies/:companyId/reviews
   * Create review for a company (customer only)
   */
  fastify.post(
    '/companies/:companyId',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { companyId } = request.params as { companyId: string };
      const data = createReviewSchema.parse(request.body);

      const customer = await db.query.customers.findFirst({
        where: eq(customers.userId, request.user.userId),
      });

      if (!customer) {
        return reply
          .status(404)
          .send({ code: 'CUSTOMER_NOT_FOUND', message: 'Customer profile not found' });
      }

      const review = await reviewService.createReview(customer.id, companyId, data);

      return reply.status(201).send({
        message: 'Review created successfully',
        review,
      });
    }
  );
}
