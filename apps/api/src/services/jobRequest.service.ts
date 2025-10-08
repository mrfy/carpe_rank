import { db } from '../db/index.js';
import { jobRequests } from '../db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import type {
  CreateJobRequest,
  UpdateJobRequest,
  ListJobRequestsInput,
} from '@carpenters-ranking/shared';

export class JobRequestService {
  /**
   * Create new job request
   */
  async createJobRequest(customerId: string, data: CreateJobRequest) {
    const [jobRequest] = await db
      .insert(jobRequests)
      .values({
        customerId,
        ...data,
        budgetMin: data.budgetMin?.toString(),
        budgetMax: data.budgetMax?.toString(),
      })
      .returning();

    return jobRequest;
  }

  /**
   * Get job request by ID
   */
  async getJobRequestById(jobRequestId: string) {
    const jobRequest = await db.query.jobRequests.findFirst({
      where: eq(jobRequests.id, jobRequestId),
      with: {
        customer: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        offers: {
          with: {
            company: {
              columns: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
          },
          orderBy: (offers, { desc }) => [desc(offers.createdAt)],
        },
      },
    });

    if (!jobRequest) {
      throw new Error('Job request not found');
    }

    return jobRequest;
  }

  /**
   * List job requests with filters
   */
  async listJobRequests(input: ListJobRequestsInput) {
    const { page = 1, limit = 10, status, zipCode, customerId, sort = 'recent' } = input;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (status) {
      conditions.push(eq(jobRequests.status, status));
    }

    if (zipCode) {
      conditions.push(eq(jobRequests.zipCode, zipCode));
    }

    if (customerId) {
      conditions.push(eq(jobRequests.customerId, customerId));
    }

    let orderBy;
    switch (sort) {
      case 'budget_high':
        orderBy = [desc(jobRequests.budgetMax)];
        break;
      case 'budget_low':
        orderBy = [desc(jobRequests.budgetMin)];
        break;
      case 'recent':
      default:
        orderBy = [desc(jobRequests.createdAt)];
        break;
    }

    const data = await db.query.jobRequests.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy,
      limit,
      offset,
      with: {
        customer: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Get total count
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(jobRequests)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return {
      data,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
    };
  }

  /**
   * Update job request
   */
  async updateJobRequest(jobRequestId: string, customerId: string, data: UpdateJobRequest) {
    const [updated] = await db
      .update(jobRequests)
      .set({
        ...data,
        updatedAt: new Date(),
        budgetMin: data.budgetMin?.toString(),
        budgetMax: data.budgetMax?.toString(),
      })
      .where(and(eq(jobRequests.id, jobRequestId), eq(jobRequests.customerId, customerId)))
      .returning();

    if (!updated) {
      throw new Error('Job request not found or unauthorized');
    }

    return updated;
  }

  /**
   * Delete job request
   */
  async deleteJobRequest(jobRequestId: string, customerId: string) {
    const [deleted] = await db
      .delete(jobRequests)
      .where(and(eq(jobRequests.id, jobRequestId), eq(jobRequests.customerId, customerId)))
      .returning();

    if (!deleted) {
      throw new Error('Job request not found or unauthorized');
    }

    return { success: true };
  }
}

export const jobRequestService = new JobRequestService();
