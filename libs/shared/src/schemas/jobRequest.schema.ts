import { z } from 'zod';
import { paginationSchema } from './common.schema';
import { PaginationDto } from '../types';

// Create job request
export const createJobRequestSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  zipCode: z.string().min(1, 'Zip code is required').max(20),
  budgetMin: z.number().positive().optional(),
  budgetMax: z.number().positive().optional(),
  images: z.array(z.string().url()).max(10).default([]),
});

export type CreateJobRequest = z.infer<typeof createJobRequestSchema>;

// Update job request
export const updateJobRequestSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().min(10).optional(),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  zipCode: z.string().max(20).optional(),
  budgetMin: z.number().positive().optional(),
  budgetMax: z.number().positive().optional(),
  images: z.array(z.string().url()).max(10).optional(),
  status: z.enum(['open', 'in_progress', 'completed', 'cancelled']).optional(),
});

export type UpdateJobRequest = z.infer<typeof updateJobRequestSchema>;

// List job requests query
export const listJobRequestsSchema = paginationSchema.extend({
  status: z.enum(['open', 'in_progress', 'completed', 'cancelled']).optional(),
  zipCode: z.string().optional(),
  customerId: z.string().uuid().optional(),
  sort: z.enum(['recent', 'budget_high', 'budget_low']).default('recent'),
});

export type ListJobRequestsInput = z.infer<typeof listJobRequestsSchema>;

// Response DTOs (plain classes without decorators - dates will be transformed manually or with Zod)

export class CustomerDto {
  id!: string;
  firstName!: string | null;
  lastName!: string | null;
}

export class JobRequestResponseDto {
  id!: string;
  customerId!: string;
  title!: string;
  description!: string;
  address!: string | null;
  city!: string | null;
  zipCode!: string;
  budgetMin!: string | null;
  budgetMax!: string | null;
  images!: string[];
  status!: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt!: Date;
  updatedAt!: Date;
  customer?: CustomerDto;
  offerCount?: number;
}

export class JobRequestListResponseDto {
  data!: JobRequestResponseDto[];
  pagination!: PaginationDto;
}
