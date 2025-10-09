import type { FastifyInstance } from 'fastify';
import { companyService } from '../services/company.service.js';
import {
  updateCompanyProfileSchema,
  companySearchSchema,
  addSpecializationSchema,
} from '@carpenters-ranking/shared';
import {
  authenticate,
  requireCompany,
  optionalAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';

export async function companyRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/companies
   * Search/list companies with filters (public)
   */
  fastify.get('/', { preHandler: optionalAuth }, async (request: AuthenticatedRequest, _reply) => {
    const query = companySearchSchema.parse(request.query);

    const result = await companyService.searchCompanies(query);

    return result;
  });

  /**
   * GET /api/companies/:id
   * Get company profile by ID (public)
   */
  fastify.get('/:id', async (request, _reply) => {
    const { id } = request.params as { id: string };

    const company = await companyService.getCompanyById(id);

    return { company };
  });

  /**
   * GET /api/companies/:id/stats
   * Get company rating stats (public)
   */
  fastify.get('/:id/stats', async (request, _reply) => {
    const { id } = request.params as { id: string };

    const stats = await companyService.getCompanyStats(id);
    console.log('⚡⚡ ~ companyRoutes ~ stats:', stats);

    return { stats };
  });

  /**
   * GET /api/companies/me/profile
   * Get current company's own profile
   */
  fastify.get(
    '/me/profile',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const company = await companyService.getCompanyByUserId(request.user.userId);

      return { company };
    }
  );

  /**
   * PUT /api/companies/me/profile
   * Update current company's profile
   */
  fastify.put(
    '/me/profile',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const data = updateCompanyProfileSchema.parse(request.body);

      // Get company ID from user
      const company = await companyService.getCompanyByUserId(request.user.userId);

      const updated = await companyService.updateCompanyProfile(company.id, data);

      return {
        message: 'Profile updated successfully',
        company: updated,
      };
    }
  );

  /**
   * POST /api/companies/me/specializations
   * Add specialization to current company
   */
  fastify.post(
    '/me/specializations',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { specializationId } = addSpecializationSchema.parse(request.body);

      const company = await companyService.getCompanyByUserId(request.user.userId);

      await companyService.addSpecialization(company.id, specializationId);

      return {
        message: 'Specialization added successfully',
      };
    }
  );

  /**
   * DELETE /api/companies/me/specializations/:specializationId
   * Remove specialization from current company
   */
  fastify.delete(
    '/me/specializations/:specializationId',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { specializationId } = request.params as { specializationId: string };

      const company = await companyService.getCompanyByUserId(request.user.userId);

      await companyService.removeSpecialization(company.id, specializationId);

      return {
        message: 'Specialization removed successfully',
      };
    }
  );

  /**
   * GET /api/companies/specializations
   * Get all available specializations (public)
   */
  fastify.get('/specializations/all', async (_request, _reply) => {
    const specializations = await companyService.getAllSpecializations();

    return { specializations };
  });
}
