import { db } from '../db/index.js';
import {
  users,
  customers,
  companies,
  jobRequests,
  reviews,
  offers,
  projects,
} from '../db/schema.js';
import { eq, sql, count, desc } from 'drizzle-orm';
import { Role } from '@carpenters-ranking/shared';

export interface PlatformStats {
  totalUsers: number;
  totalCustomers: number;
  totalCompanies: number;
  totalJobRequests: number;
  openJobRequests: number;
  totalOffers: number;
  totalReviews: number;
  totalProjects: number;
  averageRating: number;
}

export interface UserWithDetails {
  id: string;
  email: string;
  role: 'customer' | 'company' | 'admin';
  createdAt: Date;
  customer?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
  } | null;
  company?: {
    id: string;
    name: string;
    city: string | null;
    state: string | null;
  } | null;
}

export const adminService = {
  /**
   * Get platform-wide statistics
   */
  async getPlatformStats(): Promise<PlatformStats> {
    const [
      totalUsersResult,
      totalCustomersResult,
      totalCompaniesResult,
      totalJobRequestsResult,
      openJobRequestsResult,
      totalOffersResult,
      totalReviewsResult,
      totalProjectsResult,
      avgRatingResult,
    ] = await Promise.all([
      db.select({ count: count() }).from(users),
      db.select({ count: count() }).from(customers),
      db.select({ count: count() }).from(companies),
      db.select({ count: count() }).from(jobRequests),
      db.select({ count: count() }).from(jobRequests).where(eq(jobRequests.status, 'open')),
      db.select({ count: count() }).from(offers),
      db.select({ count: count() }).from(reviews),
      db.select({ count: count() }).from(projects),
      db.select({ avg: sql<string>`AVG(${reviews.rating})` }).from(reviews),
    ]);

    return {
      totalUsers: totalUsersResult[0]?.count || 0,
      totalCustomers: totalCustomersResult[0]?.count || 0,
      totalCompanies: totalCompaniesResult[0]?.count || 0,
      totalJobRequests: totalJobRequestsResult[0]?.count || 0,
      openJobRequests: openJobRequestsResult[0]?.count || 0,
      totalOffers: totalOffersResult[0]?.count || 0,
      totalReviews: totalReviewsResult[0]?.count || 0,
      totalProjects: totalProjectsResult[0]?.count || 0,
      averageRating: avgRatingResult[0]?.avg ? parseFloat(avgRatingResult[0].avg) : 0,
    };
  },

  /**
   * Get all users with details
   */
  async getAllUsers(filters?: { role?: Role }): Promise<UserWithDetails[]> {
    let query = db
      .select({
        user: users,
        customer: customers,
        company: companies,
      })
      .from(users)
      .leftJoin(customers, eq(users.id, customers.userId))
      .leftJoin(companies, eq(users.id, companies.userId))
      .orderBy(desc(users.createdAt));

    if (filters?.role) {
      query = query.where(eq(users.role, filters.role)) as any;
    }

    const results = await query;

    return results.map(result => ({
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      createdAt: result.user.createdAt,
      customer: result.customer
        ? {
            id: result.customer.id,
            firstName: result.customer.firstName,
            lastName: result.customer.lastName,
            phone: result.customer.phone,
          }
        : null,
      company: result.company
        ? {
            id: result.company.id,
            name: result.company.name,
            city: result.company.city,
            state: result.company.state,
          }
        : null,
    }));
  },

  /**
   * Get user by ID with full details
   */
  async getUserById(userId: string): Promise<UserWithDetails | null> {
    const results = await db
      .select({
        user: users,
        customer: customers,
        company: companies,
      })
      .from(users)
      .leftJoin(customers, eq(users.id, customers.userId))
      .leftJoin(companies, eq(users.id, companies.userId))
      .where(eq(users.id, userId))
      .limit(1);

    if (results.length === 0) {
      return null;
    }

    const result = results[0];
    return {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      createdAt: result.user.createdAt,
      customer: result.customer
        ? {
            id: result.customer.id,
            firstName: result.customer.firstName,
            lastName: result.customer.lastName,
            phone: result.customer.phone,
          }
        : null,
      company: result.company
        ? {
            id: result.company.id,
            name: result.company.name,
            city: result.company.city,
            state: result.company.state,
          }
        : null,
    };
  },

  /**
   * Delete a user (and cascading data)
   */
  async deleteUser(userId: string): Promise<void> {
    await db.delete(users).where(eq(users.id, userId));
  },
};
