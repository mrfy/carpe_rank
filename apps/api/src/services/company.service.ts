import type { CompanySearchInput, UpdateCompanyProfile } from '@carpenters-ranking/shared';
import { and, desc, eq, ilike, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { companies, companySpecializations, reviews, specializations } from '../db/schema.js';

export class CompanyService {
  /**
   * Get company by ID with full details
   */
  async getCompanyById(companyId: string) {
    const company = await db.query.companies.findFirst({
      where: eq(companies.id, companyId),
      with: {
        user: {
          columns: {
            email: true,
            role: true,
          },
        },
        specializations: {
          with: {
            specialization: true,
          },
        },
        projects: {
          orderBy: (projects, { desc }) => [desc(projects.createdAt)],
          limit: 6,
        },
      },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    // Calculate stats
    const stats = await this.getCompanyStats(companyId);

    // Transform specializations to match schema
    const transformedSpecializations = company.specializations?.map(cs => cs.specialization) || [];

    return {
      ...company,
      avgRating: stats.avgRating,
      totalReviews: stats.totalReviews,
      specializations: transformedSpecializations,
    };
  }

  /**
   * Get company by user ID
   */
  async getCompanyByUserId(userId: string) {
    const company = await db.query.companies.findFirst({
      where: eq(companies.userId, userId),
      with: {
        specializations: {
          with: {
            specialization: true,
          },
        },
      },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    return company;
  }

  /**
   * Update company profile
   */
  async updateCompanyProfile(companyId: string, data: UpdateCompanyProfile) {
    const [updated] = await db
      .update(companies)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, companyId))
      .returning();

    if (!updated) {
      throw new Error('Company not found');
    }

    return updated;
  }

  /**
   * Search/list companies with filters
   */
  async searchCompanies(input: CompanySearchInput) {
    const { page = 1, limit = 10, search, specialization, zipCode, sort = 'best_match' } = input;
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];

    if (search) {
      conditions.push(ilike(companies.name, `%${search}%`));
    }

    if (zipCode) {
      conditions.push(eq(companies.zipCode, zipCode));
    }

    // Base query
    let query = db
      .select({
        id: companies.id,
        name: companies.name,
        description: companies.description,
        logoUrl: companies.logoUrl,
        city: companies.city,
        zipCode: companies.zipCode,
        yearsInBusiness: companies.yearsInBusiness,
        teamSize: companies.teamSize,
        createdAt: companies.createdAt,
        avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`.as('avg_rating'),
        totalReviews: sql<number>`COUNT(${reviews.id})`.as('total_reviews'),
      })
      .from(companies)
      .leftJoin(reviews, eq(companies.id, reviews.companyId))
      .groupBy(companies.id);

    // Apply conditions
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    // Handle specialization filter
    if (specialization) {
      query = query
        .innerJoin(companySpecializations, eq(companies.id, companySpecializations.companyId))
        .innerJoin(
          specializations,
          and(
            eq(companySpecializations.specializationId, specializations.id),
            eq(specializations.slug, specialization)
          )
        ) as typeof query;
    }

    // Apply sorting
    switch (sort) {
      case 'highest_rated':
        query = query.orderBy(desc(sql`avg_rating`)) as typeof query;
        break;
      case 'most_reviews':
        query = query.orderBy(desc(sql`total_reviews`)) as typeof query;
        break;
      case 'best_match':
      default:
        // Best match: combination of rating and review count
        query = query.orderBy(
          desc(
            sql`(COALESCE(AVG(${reviews.rating}), 0) * 0.7 + LEAST(COUNT(${reviews.id}), 50) * 0.01)`
          )
        ) as typeof query;
        break;
    }

    // Execute query with pagination
    const results = await query.limit(limit).offset(offset);

    // Convert avgRating and totalReviews from strings to numbers
    const formattedResults = results.map(company => ({
      ...company,
      avgRating: Number(company.avgRating) || 0,
      totalReviews: Number(company.totalReviews) || 0,
    }));

    // Get total count
    const countQuery = db
      .select({ count: sql<number>`count(DISTINCT ${companies.id})` })
      .from(companies);

    if (specialization) {
      countQuery
        .innerJoin(companySpecializations, eq(companies.id, companySpecializations.companyId))
        .innerJoin(
          specializations,
          and(
            eq(companySpecializations.specializationId, specializations.id),
            eq(specializations.slug, specialization)
          )
        );
    }

    if (conditions.length > 0) {
      countQuery.where(and(...conditions));
    }

    const [{ count: total }] = await countQuery;

    return {
      data: formattedResults,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get company stats (rating and reviews)
   */
  async getCompanyStats(companyId: string) {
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

    console.log('⚡⚡ ~ CompanyService ~ getCompanyStats ~ stats:', stats);

    return {
      avgRating: Number(stats?.avgRating) || null,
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

  /**
   * Add specialization to company
   */
  async addSpecialization(companyId: string, specializationId: string) {
    // Check if already exists
    const existing = await db.query.companySpecializations.findFirst({
      where: and(
        eq(companySpecializations.companyId, companyId),
        eq(companySpecializations.specializationId, specializationId)
      ),
    });

    if (existing) {
      throw new Error('Specialization already added');
    }

    const [result] = await db
      .insert(companySpecializations)
      .values({
        companyId,
        specializationId,
      })
      .returning();

    return result;
  }

  /**
   * Remove specialization from company
   */
  async removeSpecialization(companyId: string, specializationId: string) {
    await db
      .delete(companySpecializations)
      .where(
        and(
          eq(companySpecializations.companyId, companyId),
          eq(companySpecializations.specializationId, specializationId)
        )
      );

    return { success: true };
  }

  /**
   * Get all specializations
   */
  async getAllSpecializations() {
    return db.query.specializations.findMany({
      orderBy: (specializations, { asc }) => [asc(specializations.name)],
    });
  }
}

export const companyService = new CompanyService();
