import { db } from '../db/index.js';
import { offers, jobRequests } from '../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import type { CreateOffer, UpdateOffer, ListOffersInput } from '@carpenters-ranking/shared';

export class OfferService {
  /**
   * Create new offer
   */
  async createOffer(companyId: string, jobRequestId: string, data: CreateOffer) {
    // Verify job request exists and is open
    const jobRequest = await db.query.jobRequests.findFirst({
      where: eq(jobRequests.id, jobRequestId),
    });

    if (!jobRequest) {
      throw new Error('Job request not found');
    }

    if (jobRequest.status !== 'open') {
      throw new Error('Job request is not open for offers');
    }

    const [offer] = await db
      .insert(offers)
      .values({
        ...data,
        companyId,
        jobRequestId,
        price: data.price?.toString(),
      })
      .returning();

    return offer;
  }

  /**
   * Get offer by ID
   */
  async getOfferById(offerId: string) {
    const offer = await db.query.offers.findFirst({
      where: eq(offers.id, offerId),
      with: {
        company: {
          columns: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
        jobRequest: {
          columns: {
            id: true,
            title: true,
            zipCode: true,
          },
        },
      },
    });

    if (!offer) {
      throw new Error('Offer not found');
    }

    return offer;
  }

  /**
   * List offers with filters
   */
  async listOffers(input: ListOffersInput) {
    const { page = 1, limit = 10, jobRequestId, companyId, status, sort = 'recent' } = input;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (jobRequestId) {
      conditions.push(eq(offers.jobRequestId, jobRequestId));
    }

    if (companyId) {
      conditions.push(eq(offers.companyId, companyId));
    }

    if (status) {
      conditions.push(eq(offers.status, status));
    }

    let orderBy;
    switch (sort) {
      case 'price_high':
        orderBy = [desc(offers.price)];
        break;
      case 'price_low':
        orderBy = [desc(offers.price)]; // We'll reverse this in query
        break;
      case 'recent':
      default:
        orderBy = [desc(offers.createdAt)];
        break;
    }

    const data = await db.query.offers.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy,
      limit,
      offset,
      with: {
        company: {
          columns: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
        jobRequest: {
          columns: {
            id: true,
            title: true,
            zipCode: true,
          },
        },
      },
    });

    return { data };
  }

  /**
   * Update offer
   */
  async updateOffer(offerId: string, companyId: string, data: UpdateOffer) {
    const [updated] = await db
      .update(offers)
      .set({
        ...data,
        updatedAt: new Date(),
        price: data.price?.toString(),
      })
      .where(and(eq(offers.id, offerId), eq(offers.companyId, companyId)))
      .returning();

    if (!updated) {
      throw new Error('Offer not found or unauthorized');
    }

    return updated;
  }

  /**
   * Accept offer (customer action)
   */
  async acceptOffer(offerId: string, customerId: string) {
    const offer = await db.query.offers.findFirst({
      where: eq(offers.id, offerId),
      with: {
        jobRequest: true,
      },
    });

    if (!offer) {
      throw new Error('Offer not found');
    }

    if (offer.jobRequest.customerId !== customerId) {
      throw new Error('Unauthorized to accept this offer');
    }

    if (offer.jobRequest.status !== 'open') {
      throw new Error('Job request is no longer open');
    }

    // Update offer to accepted and job request to in_progress
    await db.transaction(async tx => {
      await tx
        .update(offers)
        .set({ status: 'accepted', updatedAt: new Date() })
        .where(eq(offers.id, offerId));

      await tx
        .update(jobRequests)
        .set({ status: 'in_progress', updatedAt: new Date() })
        .where(eq(jobRequests.id, offer.jobRequestId));

      // Decline all other offers for this job request
      await tx
        .update(offers)
        .set({ status: 'declined', updatedAt: new Date() })
        .where(and(eq(offers.jobRequestId, offer.jobRequestId), eq(offers.status, 'pending')));
    });

    return await this.getOfferById(offerId);
  }

  /**
   * Delete/withdraw offer
   */
  async deleteOffer(offerId: string, companyId: string) {
    const [deleted] = await db
      .delete(offers)
      .where(and(eq(offers.id, offerId), eq(offers.companyId, companyId)))
      .returning();

    if (!deleted) {
      throw new Error('Offer not found or unauthorized');
    }

    return { success: true };
  }
}

export const offerService = new OfferService();
