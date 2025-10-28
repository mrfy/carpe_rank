# Stage 1: Build stage
FROM node:22.15.1-alpine3.21 AS builder

# Set working directory
WORKDIR /app

# Copy workspace root package files
COPY package*.json ./

# Copy shared package
COPY packages/shared ./packages/shared

# Copy web package
COPY apps/web ./apps/web

# Install all dependencies
RUN npm ci

# Build shared package first
RUN npm run build:shared

# Build web application
RUN npm run build:web

# Stage 2: Production runtime with Nginx
FROM nginx:alpine

# Install curl for health checks
RUN apk add --no-cache curl

# Copy custom nginx configuration
COPY apps/web/nginx.conf /etc/nginx/nginx.conf

# Copy built static files from builder stage
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

# Create non-root user for nginx
RUN addgroup -g 1001 -S nginx && adduser -S nginx -u 1001 || true

# Set proper permissions
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d

RUN touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

# Switch to non-root user
USER nginx

# Expose port 8080 (non-privileged port)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
