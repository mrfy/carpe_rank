import type { FastifyInstance } from 'fastify';
import { jobRequestService } from '../services/jobRequest.service.js';
import { companyService } from '../services/company.service.js';
import {
  createJobRequestSchema,
  updateJobRequestSchema,
  listJobRequestsSchema,
} from '@carpenters-ranking/shared';
import {
  authenticate,
  requireCustomer,
  requireCompany,
  optionalAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { customers } from '../db/schema.js';
import { db } from '../db/index.js';
import { eq } from 'drizzle-orm';

export async function jobRequestRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/job-requests
   * List job requests with filters
   */
  fastify.get('/', { preHandler: optionalAuth }, async (request: AuthenticatedRequest, reply) => {
    const query = listJobRequestsSchema.parse(request.query);

    const result = await jobRequestService.listJobRequests(query);

    return result;
  });

  /**
   * GET /api/job-requests/:id
   * Get job request by ID
   */
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const jobRequest = await jobRequestService.getJobRequestById(id);

    return { jobRequest };
  });

  /**
   * POST /api/job-requests
   * Create new job request (customer only)
   */
  fastify.post(
    '/',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const data = createJobRequestSchema.parse(request.body);

      // Get customer ID from user
      const customer = await db.query.customers.findFirst({
        where: eq(customers.userId, request.user.userId),
      });

      if (!customer) {
        return reply
          .status(404)
          .send({ code: 'CUSTOMER_NOT_FOUND', message: 'Customer profile not found' });
      }

      const jobRequest = await jobRequestService.createJobRequest(customer.id, data);

      return reply.status(201).send({
        message: 'Job request created successfully',
        jobRequest,
      });
    }
  );

  /**
   * PUT /api/job-requests/:id
   * Update job request (customer only, own requests)
   */
  fastify.put(
    '/:id',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { id } = request.params as { id: string };
      const data = updateJobRequestSchema.parse(request.body);

      const customer = await db.query.customers.findFirst({
        where: eq(customers.userId, request.user.userId),
      });

      if (!customer) {
        return reply
          .status(404)
          .send({ code: 'CUSTOMER_NOT_FOUND', message: 'Customer profile not found' });
      }

      const jobRequest = await jobRequestService.updateJobRequest(id, customer.id, data);

      return {
        message: 'Job request updated successfully',
        jobRequest,
      };
    }
  );

  /**
   * DELETE /api/job-requests/:id
   * Delete job request (customer only, own requests)
   */
  fastify.delete(
    '/:id',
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

      await jobRequestService.deleteJobRequest(id, customer.id);

      return {
        message: 'Job request deleted successfully',
      };
    }
  );
}
