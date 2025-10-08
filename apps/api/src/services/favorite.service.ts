import { db } from '../db/index.js';
import { favorites, companies, companySpecializations, specializations } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import type { CompanyWithSpecializations } from './company.service.js';

export const favoriteService = {
  /**
   * Add a company to customer's favorites
   */
  async addFavorite(customerId: string, companyId: string) {
    // Check if already favorited
    const existing = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.customerId, customerId), eq(favorites.companyId, companyId)))
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const [favorite] = await db.insert(favorites).values({ customerId, companyId }).returning();
    return favorite;
  },

  /**
   * Remove a company from customer's favorites
   */
  async removeFavorite(customerId: string, companyId: string) {
    await db
      .delete(favorites)
      .where(and(eq(favorites.customerId, customerId), eq(favorites.companyId, companyId)));
  },

  /**
   * Get all favorited companies for a customer
   */
  async getFavorites(customerId: string): Promise<CompanyWithSpecializations[]> {
    const favoriteCompanies = await db
      .select({
        company: companies,
      })
      .from(favorites)
      .innerJoin(companies, eq(favorites.companyId, companies.id))
      .where(eq(favorites.customerId, customerId))
      .orderBy(favorites.createdAt);

    // For each company, fetch specializations
    const companiesWithSpecs: CompanyWithSpecializations[] = await Promise.all(
      favoriteCompanies.map(async ({ company }) => {
        const specs = await db
          .select({
            id: specializations.id,
            name: specializations.name,
            slug: specializations.slug,
          })
          .from(companySpecializations)
          .innerJoin(
            specializations,
            eq(companySpecializations.specializationId, specializations.id)
          )
          .where(eq(companySpecializations.companyId, company.id));

        return {
          ...company,
          avgRating: company.avgRating ? parseFloat(company.avgRating) : 0,
          specializations: specs,
        };
      })
    );

    return companiesWithSpecs;
  },

  /**
   * Check if a company is favorited by a customer
   */
  async isFavorited(customerId: string, companyId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.customerId, customerId), eq(favorites.companyId, companyId)))
      .limit(1);

    return result.length > 0;
  },

  /**
   * Get favorite count for a company
   */
  async getFavoriteCount(companyId: string): Promise<number> {
    const result = await db.select().from(favorites).where(eq(favorites.companyId, companyId));
    return result.length;
  },
};
