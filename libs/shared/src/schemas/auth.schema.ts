import { z } from "zod";
import { Role } from "../types/role.enum";

// Register schema
export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  role: z.enum([Role.CUSTOMER, Role.COMPANY]),
  // Customer fields
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  // Company fields
  companyName: z.string().min(1).max(255).optional(),
  phone: z.string().max(50).optional(),
  zipCode: z.string().max(20).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// User response
export const userResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum([Role.CUSTOMER, Role.COMPANY, Role.ADMIN]),
  createdAt: z.date(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;

// Auth response
export const authResponseSchema = z.object({
  user: userResponseSchema,
  accessToken: z.string().optional(), // Only for development, use cookies in production
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

// Password reset request
export const passwordResetRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;

// Password reset
export const passwordResetSchema = z.object({
  token: z.string(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export type PasswordReset = z.infer<typeof passwordResetSchema>;
