import { db } from '../db/index.js';
import { projects } from '../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import type { CreateProject, UpdateProject } from '../schemas/project.schema.js';

export class ProjectService {
  /**
   * Create new project
   */
  async createProject(companyId: string, data: CreateProject) {
    const [project] = await db
      .insert(projects)
      .values({
        companyId,
        title: data.title,
        description: data.description,
        images: data.images || [],
      })
      .returning();

    return project;
  }

  /**
   * Get project by ID
   */
  async getProjectById(projectId: string) {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
      with: {
        company: {
          columns: {
            id: true,
            name: true,
            logoUrl: true,
            city: true,
            zipCode: true,
          },
        },
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  /**
   * Get all projects for a company
   */
  async getCompanyProjects(companyId: string) {
    return db.query.projects.findMany({
      where: eq(projects.companyId, companyId),
      orderBy: [desc(projects.createdAt)],
    });
  }

  /**
   * Update project
   */
  async updateProject(projectId: string, companyId: string, data: UpdateProject) {
    const [updated] = await db
      .update(projects)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, projectId), eq(projects.companyId, companyId)))
      .returning();

    if (!updated) {
      throw new Error('Project not found or unauthorized');
    }

    return updated;
  }

  /**
   * Delete project
   */
  async deleteProject(projectId: string, companyId: string) {
    const [deleted] = await db
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.companyId, companyId)))
      .returning();

    if (!deleted) {
      throw new Error('Project not found or unauthorized');
    }

    return { success: true };
  }

  /**
   * Verify project belongs to company
   */
  async verifyProjectOwnership(projectId: string, companyId: string): Promise<boolean> {
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.companyId, companyId)),
    });

    return !!project;
  }
}

export const projectService = new ProjectService();
