import type { FastifyInstance } from 'fastify';
import { offerService } from '../services/offer.service.js';
import { companyService } from '../services/company.service.js';
import {
  createOfferSchema,
  updateOfferSchema,
  listOffersSchema,
  acceptOfferSchema,
} from '@carpenters-ranking/shared';
import {
  authenticate,
  requireCustomer,
  requireCompany,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { customers } from '../db/schema.js';
import { db } from '../db/index.js';
import { eq } from 'drizzle-orm';

export async function offerRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/offers
   * List offers with filters
   */
  fastify.get('/', { preHandler: authenticate }, async (request: AuthenticatedRequest, reply) => {
    const query = listOffersSchema.parse(request.query);

    const result = await offerService.listOffers(query);

    return result;
  });

  /**
   * GET /api/offers/:id
   * Get offer by ID
   */
  fastify.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const offer = await offerService.getOfferById(id);

    return { offer };
  });

  /**
   * POST /api/job-requests/:jobRequestId/offers
   * Create new offer for a job request (company only)
   */
  fastify.post(
    '/job-requests/:jobRequestId/offers',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { jobRequestId } = request.params as { jobRequestId: string };
      const data = createOfferSchema.parse(request.body);

      const company = await companyService.getCompanyByUserId(request.user.userId);

      const offer = await offerService.createOffer(company.id, jobRequestId, data);

      return reply.status(201).send({
        message: 'Offer created successfully',
        offer,
      });
    }
  );

  /**
   * PUT /api/offers/:id
   * Update offer (company only, own offers)
   */
  fastify.put(
    '/:id',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { id } = request.params as { id: string };
      const data = updateOfferSchema.parse(request.body);

      const company = await companyService.getCompanyByUserId(request.user.userId);

      const offer = await offerService.updateOffer(id, company.id, data);

      return {
        message: 'Offer updated successfully',
        offer,
      };
    }
  );

  /**
   * POST /api/offers/:id/accept
   * Accept offer (customer only)
   */
  fastify.post(
    '/:id/accept',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { id } = request.params as { id: string };

      const customer = await db.query.customers.findFirst({
        where: eq(customers.userId, request.user.userId),
      });

      if (!customer) {
        return reply
          .status(404)
          .send({ code: 'CUSTOMER_NOT_FOUND', message: 'Customer profile not found' });
      }

      const offer = await offerService.acceptOffer(id, customer.id);

      return {
        message: 'Offer accepted successfully',
        offer,
      };
    }
  );

  /**
   * DELETE /api/offers/:id
   * Delete/withdraw offer (company only, own offers)
   */
  fastify.delete(
    '/:id',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { id } = request.params as { id: string };

      const company = await companyService.getCompanyByUserId(request.user.userId);

      await offerService.deleteOffer(id, company.id);

      return {
        message: 'Offer withdrawn successfully',
      };
    }
  );
}
