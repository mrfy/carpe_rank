import { createProjectSchema, updateProjectSchema } from '@carpenters-ranking/shared';
import type { FastifyInstance } from 'fastify';
import {
  authenticate,
  requireCompany,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { companyService } from '../services/company.service.js';
import { projectService } from '../services/project.service.js';
import { uploadService } from '../services/upload.service.js';

export async function projectRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/projects/:id
   * Get project by ID (public)
   */
  fastify.get('/:id', async (request, _reply) => {
    const { id } = request.params as { id: string };

    const project = await projectService.getProjectById(id);

    return { project };
  });

  /**
   * GET /api/companies/:companyId/projects
   * Get all projects for a company (public)
   */
  fastify.get('/company/:companyId', async (request, _reply) => {
    const { companyId } = request.params as { companyId: string };

    const projects = await projectService.getCompanyProjects(companyId);

    return { projects };
  });

  /**
   * POST /api/projects
   * Create new project (company only)
   */
  fastify.post(
    '/',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const data = createProjectSchema.parse(request.body);

      // Get company ID from user
      const company = await companyService.getCompanyByUserId(request.user.userId);

      const project = await projectService.createProject(company.id, data);

      return reply.status(201).send({
        message: 'Project created successfully',
        project,
      });
    }
  );

  /**
   * PUT /api/projects/:id
   * Update project (company only, own projects)
   */
  fastify.put(
    '/:id',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const { id } = request.params as { id: string };
      const data = updateProjectSchema.parse(request.body);

      const company = await companyService.getCompanyByUserId(request.user.userId);

      const project = await projectService.updateProject(id, company.id, data);

      return {
        message: 'Project updated successfully',
        project,
      };
    }
  );

  /**
   * DELETE /api/projects/:id
   * Delete project (company only, own projects)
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

      await projectService.deleteProject(id, company.id);

      return {
        message: 'Project deleted successfully',
      };
    }
  );

  /**
   * POST /api/projects/upload
   * Upload project images (company only)
   */
  fastify.post(
    '/upload',
    { preHandler: [authenticate, requireCompany] },
    async (request: AuthenticatedRequest, reply) => {
      if (!request.user) {
        return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
      }

      const data = await request.file();

      if (!data) {
        return reply.status(400).send({
          code: 'NO_FILE',
          message: 'No file uploaded',
        });
      }

      const url = await uploadService.uploadFile(data);

      return {
        message: 'File uploaded successfully',
        url,
      };
    }
  );
}
