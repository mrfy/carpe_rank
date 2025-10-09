import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

// Create offer
export const createOfferSchema = z.object({
  price: z.number().positive("Price must be positive"),
  timeline: z.string().max(100).optional(),
  message: z.string().max(1000).optional(),
});

export type CreateOffer = z.infer<typeof createOfferSchema>;

// Update offer
export const updateOfferSchema = z.object({
  price: z.number().positive().optional(),
  timeline: z.string().max(100).optional(),
  message: z.string().max(1000).optional(),
  status: z.enum(["pending", "accepted", "declined", "withdrawn"]).optional(),
});

export type UpdateOffer = z.infer<typeof updateOfferSchema>;

// List offers query
export const listOffersSchema = paginationSchema.extend({
  jobRequestId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  status: z.enum(["pending", "accepted", "declined", "withdrawn"]).optional(),
  sort: z.enum(["recent", "price_low", "price_high"]).default("recent"),
});

export type ListOffersInput = z.infer<typeof listOffersSchema>;

// Offer response
export const offerResponseSchema = z.object({
  id: z.string().uuid(),
  jobRequestId: z.string().uuid(),
  companyId: z.string().uuid(),
  price: z.string(),
  timeline: z.string().nullable(),
  message: z.string().nullable(),
  status: z.enum(["pending", "accepted", "declined", "withdrawn"]),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // Optional company info
  company: z
    .object({
      id: z.string().uuid(),
      name: z.string(),
      logoUrl: z.string().nullable(),
      avgRating: z.number().nullable(),
      totalReviews: z.number(),
    })
    .optional(),
  // Optional job request info
  jobRequest: z
    .object({
      id: z.string().uuid(),
      title: z.string(),
      zipCode: z.string(),
    })
    .optional(),
});

export type OfferResponse = z.infer<typeof offerResponseSchema>;

// Accept offer
export const acceptOfferSchema = z.object({
  offerId: z.string().uuid(),
});

export type AcceptOffer = z.infer<typeof acceptOfferSchema>;
