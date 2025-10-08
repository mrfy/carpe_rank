import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { env } from './config.js';
import { checkDatabaseConnection } from './db/index.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { authRoutes } from './routes/auth.routes.js';
import { companyRoutes } from './routes/company.routes.js';
import { projectRoutes } from './routes/project.routes.js';
import { jobRequestRoutes } from './routes/jobRequest.routes.js';
import { offerRoutes } from './routes/offer.routes.js';
import { reviewRoutes } from './routes/review.routes.js';
import { favoriteRoutes } from './routes/favorite.routes.js';
import { adminRoutes } from './routes/admin.routes.js';

const fastify = Fastify({
  logger: {
    level: env.NODE_ENV === 'development' ? 'info' : 'warn',
    transport:
      env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
            },
          }
        : undefined,
  },
});

// Set error handler
fastify.setErrorHandler(errorHandler);

// Security plugins
await fastify.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
});

await fastify.register(cors, {
  origin: env.NODE_ENV === 'development' ? 'http://localhost:5173' : false,
  credentials: true,
});

// Rate limiting - more relaxed in development
await fastify.register(rateLimit, {
  max: env.NODE_ENV === 'development' ? 1000 : 100,
  timeWindow: '15 minutes',
});

await fastify.register(cookie, {
  secret: env.JWT_ACCESS_SECRET,
  parseOptions: {},
});

await fastify.register(multipart, {
  limits: {
    fileSize: parseInt(env.MAX_FILE_SIZE),
  },
});

// Health check endpoints
fastify.get('/healthz', async (_request, _reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

fastify.get('/readyz', async (_request, reply) => {
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected) {
    return reply.status(503).send({
      status: 'error',
      database: 'disconnected',
    });
  }

  return {
    status: 'ok',
    database: 'connected',
  };
});

// API routes
fastify.get('/api', async (_request, _reply) => {
  return {
    name: 'Carpenters Ranking API',
    version: '1.0.0',
    environment: env.NODE_ENV,
  };
});

// Register all routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(companyRoutes, { prefix: '/api/companies' });
await fastify.register(projectRoutes, { prefix: '/api/projects' });
await fastify.register(jobRequestRoutes, { prefix: '/api/job-requests' });
await fastify.register(offerRoutes, { prefix: '/api/offers' });
await fastify.register(reviewRoutes, { prefix: '/api/reviews' });
await fastify.register(favoriteRoutes, { prefix: '/api/favorites' });
await fastify.register(adminRoutes, { prefix: '/api/admin' });

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: parseInt(env.PORT), host: env.HOST });
    console.log(`🚀 Server listening on http://${env.HOST}:${env.PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
