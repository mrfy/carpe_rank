import type { FastifyRequest, FastifyReply, FastifyError } from 'fastify';
import { ZodError } from 'zod';

/**
 * Global error handler middleware
 */
export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Log error
  request.log.error(error);

  // Zod validation errors
  if (error instanceof ZodError) {
    return reply.status(400).send({
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
      })),
    });
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return reply.status(401).send({
      code: 'INVALID_TOKEN',
      message: 'Invalid token',
    });
  }

  if (error.name === 'TokenExpiredError') {
    return reply.status(401).send({
      code: 'TOKEN_EXPIRED',
      message: 'Token has expired',
    });
  }

  // Database errors
  if (error.message?.includes('duplicate key')) {
    return reply.status(409).send({
      code: 'DUPLICATE_ENTRY',
      message: 'Resource already exists',
    });
  }

  if (error.message?.includes('foreign key constraint')) {
    return reply.status(400).send({
      code: 'INVALID_REFERENCE',
      message: 'Referenced resource does not exist',
    });
  }

  // Custom application errors
  if (error.message === 'User with this email already exists') {
    return reply.status(409).send({
      code: 'EMAIL_EXISTS',
      message: error.message,
    });
  }

  if (error.message === 'Invalid credentials') {
    return reply.status(401).send({
      code: 'INVALID_CREDENTIALS',
      message: error.message,
    });
  }

  if (error.message === 'User not found') {
    return reply.status(404).send({
      code: 'USER_NOT_FOUND',
      message: error.message,
    });
  }

  // Rate limit errors
  if (error.statusCode === 429) {
    return reply.status(429).send({
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later',
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send({
    code: error.code || 'INTERNAL_SERVER_ERROR',
    message: error.message || 'An unexpected error occurred',
  });
}
