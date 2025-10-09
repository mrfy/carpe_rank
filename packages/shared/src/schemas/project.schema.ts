import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

// Create project
export const createProjectSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  images: z
    .array(z.string().url())
    .max(10)
    .optional()
    .default([]),
});

export type CreateProject = z.infer<typeof createProjectSchema>;

// Update project
export const updateProjectSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  images: z.array(z.string().url()).min(1).max(10).optional(),
});

export type UpdateProject = z.infer<typeof updateProjectSchema>;

// List projects query
export const listProjectsSchema = paginationSchema.extend({
  companyId: z.string().uuid().optional(),
});

export type ListProjectsInput = z.infer<typeof listProjectsSchema>;

// Project response
export const projectResponseSchema = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  images: z.array(z.string()),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // Optional company info
  company: z
    .object({
      id: z.string().uuid(),
      name: z.string(),
      logoUrl: z.string().nullable(),
    })
    .optional(),
});

export type ProjectResponse = z.infer<typeof projectResponseSchema>;
