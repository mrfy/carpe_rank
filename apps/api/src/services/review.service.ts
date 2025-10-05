import { db } from '../db/index.js';
import { reviews, offers } from '../db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import type { CreateReview, ListReviewsInput } from '../schemas/review.schema.js';

export class ReviewService {
  /**
   * Create new review
   */
  async createReview(customerId: string, companyId: string, data: CreateReview) {
    // If offerId provided, verify it belongs to this customer and company
    if (data.offerId) {
      const offer = await db.query.offers.findFirst({
        where: eq(offers.id, data.offerId),
        with: {
          jobRequest: true,
        },
      });

      if (!offer) {
        throw new Error('Offer not found');
      }

      if (offer.companyId !== companyId) {
        throw new Error('Offer does not belong to this company');
      }

      if (offer.jobRequest.customerId !== customerId) {
        throw new Error('Unauthorized to review this offer');
      }

      if (offer.status !== 'accepted') {
        throw new Error('Can only review accepted offers');
      }

      // Check if already reviewed
      const existing = await db.query.reviews.findFirst({
        where: and(
          eq(reviews.offerId, data.offerId),
          eq(reviews.customerId, customerId)
        ),
      });

      if (existing) {
        throw new Error('You have already reviewed this offer');
      }
    }

    const [review] = await db
      .insert(reviews)
      .values({
        customerId,
        companyId,
        offerId: data.offerId || null,
        rating: data.rating,
        comment: data.comment || null,
        images: data.images || [],
      })
      .returning();

    return review;
  }

  /**
   * Get review by ID
   */
  async getReviewById(reviewId: string) {
    const review = await db.query.reviews.findFirst({
      where: eq(reviews.id, reviewId),
      with: {
        customer: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        company: {
          columns: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
    });

    if (!review) {
      throw new Error('Review not found');
    }

    return review;
  }

  /**
   * List reviews with filters
   */
  async listReviews(input: ListReviewsInput) {
    const { page = 1, limit = 10, companyId, rating, sort = 'recent' } = input;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (companyId) {
      conditions.push(eq(reviews.companyId, companyId));
    }

    if (rating) {
      conditions.push(eq(reviews.rating, rating));
    }

    let orderBy;
    switch (sort) {
      case 'highest_rated':
        orderBy = [desc(reviews.rating), desc(reviews.createdAt)];
        break;
      case 'lowest_rated':
        orderBy = [desc(reviews.rating), desc(reviews.createdAt)]; // Reverse in query
        break;
      case 'recent':
      default:
        orderBy = [desc(reviews.createdAt)];
        break;
    }

    const data = await db.query.reviews.findMany({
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
      .from(reviews)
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
   * Get review stats for a company
   */
  async getCompanyReviewStats(companyId: string) {
    const [stats] = await db
      .select({
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        totalReviews: sql<number>`COUNT(${reviews.id})`,
        rating1: sql<number>`COUNT(CASE WHEN ${reviews.rating} = 1 THEN 1 END)`,
        rating2: sql<number>`COUNT(CASE WHEN ${reviews.rating} = 2 THEN 1 END)`,
        rating3: sql<number>`COUNT(CASE WHEN ${reviews.rating} = 3 THEN 1 END)`,
        rating4: sql<number>`COUNT(CASE WHEN ${reviews.rating} = 4 THEN 1 END)`,
        rating5: sql<number>`COUNT(CASE WHEN ${reviews.rating} = 5 THEN 1 END)`,
      })
      .from(reviews)
      .where(eq(reviews.companyId, companyId));

    return {
      avgRating: stats?.avgRating || null,
      totalReviews: Number(stats?.totalReviews) || 0,
      ratingDistribution: {
        1: Number(stats?.rating1) || 0,
        2: Number(stats?.rating2) || 0,
        3: Number(stats?.rating3) || 0,
        4: Number(stats?.rating4) || 0,
        5: Number(stats?.rating5) || 0,
      },
    };
  }
}

export const reviewService = new ReviewService();
