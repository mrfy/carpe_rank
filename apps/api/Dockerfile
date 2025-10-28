# Stage 1: Build stage
FROM node:22.15.1-alpine3.21 AS builder

# Set working directory
WORKDIR /app

# Copy workspace root package files
COPY package*.json ./

# Copy shared package
COPY packages/shared ./packages/shared

# Copy API package
COPY apps/api ./apps/api

# Install all dependencies (including dev dependencies for building)
RUN npm ci

# Build shared package first
RUN npm run build:shared

# Build API
RUN npm run build:api

# Stage 2: Production runtime
FROM node:22.15.1-alpine3.21

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

# Set working directory
WORKDIR /app

# Copy workspace root package files
COPY package*.json ./

# Copy shared package (built)
COPY --from=builder /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

# Copy API package.json
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

# Install production dependencies only
ENV NODE_ENV=production
RUN npm ci --omit=dev --workspace=api --workspace=@carpenters-ranking/shared

# Copy built API files
COPY --from=builder /app/apps/api/dist ./apps/api/dist

# Create uploads directory and set permissions
RUN mkdir -p /app/apps/api/uploads && chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/readyz', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Set working directory to API
WORKDIR /app/apps/api

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/index.js"]
