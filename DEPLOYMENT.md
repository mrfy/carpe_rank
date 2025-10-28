# CarpentersRanking - Production Deployment Guide

This guide will walk you through deploying the CarpentersRanking application to a VPS using Docker containers.

## Architecture Overview

- **API Container**: Node.js Fastify backend (port 3000)
- **Web Container**: Nginx serving Vue.js SPA (port 80 → internal 8080)
- **PostgreSQL Database**: Provided externally via `DATABASE_URL`
- **Volumes**: `api-uploads` for persistent file storage

---

## Prerequisites

### Local Machine
- Docker installed (20.10+)
- Docker Hub account (or other container registry: GitHub Container Registry, AWS ECR, etc.)
- Git access to the repository

### VPS (Production Server)
- Docker installed (20.10+)
- Docker Compose installed (v2.0+)
- PostgreSQL database accessible (can be on the same VPS or external service)
- Open ports: 80 (HTTP), 443 (HTTPS - optional but recommended), 3000 (API - or use reverse proxy)
- Minimum 2GB RAM, 2 vCPU (adjust docker-compose resource limits accordingly)

---

## Step 1: Choose Your Container Registry

You need a container registry to store your Docker images. Options:

### Option A: Docker Hub (Easiest)
- Sign up at https://hub.docker.com
- Your images will be at: `docker.io/YOUR_USERNAME/IMAGE_NAME`

### Option B: GitHub Container Registry (Free for public repos)
- Images at: `ghcr.io/YOUR_GITHUB_USERNAME/IMAGE_NAME`
- Requires GitHub Personal Access Token with `write:packages` scope

### Option C: Private Registry
- AWS ECR, Google Container Registry, Azure Container Registry, etc.

**For this guide, we'll use Docker Hub as an example.**

---

## Step 2: Build Docker Images Locally

### 2.1 Login to Docker Registry

```bash
# Docker Hub
docker login

# GitHub Container Registry
echo $GITHUB_TOKEN | docker login ghcr.io -u YOUR_USERNAME --password-stdin
```

### 2.2 Build API Image

From the **project root**:

```bash
docker build -f apps/api/Dockerfile -t YOUR_USERNAME/carpenters-api:latest .
```

**Example:**
```bash
docker build -f apps/api/Dockerfile -t johndoe/carpenters-api:latest .
```

### 2.3 Build Web Image

```bash
docker build -f apps/web/Dockerfile -t YOUR_USERNAME/carpenters-web:latest .
```

**Example:**
```bash
docker build -f apps/web/Dockerfile -t johndoe/carpenters-web:latest .
```

### 2.4 Verify Images Built Successfully

```bash
docker images | grep carpenters
```

You should see:
```
johndoe/carpenters-api    latest    <image-id>    <timestamp>    <size>
johndoe/carpenters-web    latest    <image-id>    <timestamp>    <size>
```

---

## Step 3: Push Images to Registry

### 3.1 Push API Image

```bash
docker push YOUR_USERNAME/carpenters-api:latest
```

### 3.2 Push Web Image

```bash
docker push YOUR_USERNAME/carpenters-web:latest
```

### 3.3 Verify Images in Registry

- Docker Hub: Visit https://hub.docker.com/r/YOUR_USERNAME/carpenters-api
- GitHub: Visit https://github.com/YOUR_USERNAME?tab=packages

---

## Step 4: Prepare Production Environment Variables

### 4.1 On Your Local Machine

1. Copy the example file:
   ```bash
   cp .env.production.example .env.production
   ```

2. Edit `.env.production` with your production values:

```bash
# Registry configuration
DOCKER_REGISTRY=docker.io/YOUR_USERNAME
IMAGE_TAG=latest

# Database (from your cloud provider)
DATABASE_URL=postgresql://user:password@db.example.com:5432/carpenters_ranking

# Generate strong secrets
JWT_ACCESS_SECRET=$(openssl rand -base64 64)
JWT_REFRESH_SECRET=$(openssl rand -base64 64)

# Token expiration
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Upload settings
MAX_FILE_SIZE=10485760
```

**IMPORTANT:** Generate strong random secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`!

```bash
# Linux/Mac
openssl rand -base64 64

# Windows PowerShell
[Convert]::ToBase64String((1..64 | ForEach-Object { Get-Random -Maximum 256 }))
```

---

## Step 5: Update API CORS Configuration

**CRITICAL:** Before building the API image, update the CORS origin in `apps/api/src/index.ts`:

```typescript
// Change this:
await fastify.register(cors, {
  origin: env.NODE_ENV === 'development' ? 'http://localhost:5173' : false,
  credentials: true,
});

// To this (replace with your domain):
await fastify.register(cors, {
  origin: env.NODE_ENV === 'development' ? 'http://localhost:5173' : 'https://yourdomain.com',
  credentials: true,
});
```

**Then rebuild and push the API image.**

---

## Step 6: Deploy to VPS

### 6.1 SSH into Your VPS

```bash
ssh user@your-vps-ip
```

### 6.2 Install Docker (if not installed)

```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
```

### 6.3 Install Docker Compose

```bash
sudo apt-get update
sudo apt-get install docker-compose-plugin
```

Verify:
```bash
docker compose version
```

### 6.4 Create Deployment Directory

```bash
mkdir -p ~/carpenters-ranking
cd ~/carpenters-ranking
```

### 6.5 Copy Files to VPS

From your **local machine**, copy the necessary files:

```bash
# Copy docker-compose file
scp docker-compose.prod.yml user@your-vps-ip:~/carpenters-ranking/docker-compose.yml

# Copy production environment file
scp .env.production user@your-vps-ip:~/carpenters-ranking/.env
```

### 6.6 Verify Files on VPS

Back on the VPS:

```bash
ls -la ~/carpenters-ranking
```

You should see:
- `docker-compose.yml`
- `.env`

---

## Step 7: Run Database Migrations

### 7.1 Pull API Image

```bash
cd ~/carpenters-ranking
docker compose pull api
```

### 7.2 Run Migrations

If you need to run Drizzle migrations:

```bash
# Temporary container to run migrations
docker compose run --rm api sh -c "cd /app/packages/shared && npm run build && cd /app/apps/api && npx drizzle-kit migrate"
```

**Alternative:** Run migrations from your local machine if you have direct database access:

```bash
# From project root
cd apps/api
DATABASE_URL="postgresql://..." npx drizzle-kit migrate
```

---

## Step 8: Start the Application

### 8.1 Pull Images

```bash
docker compose pull
```

### 8.2 Start Services

```bash
docker compose up -d
```

### 8.3 Check Status

```bash
docker compose ps
```

You should see both containers running:
```
NAME                 STATUS              PORTS
carpenters-api       Up (healthy)        0.0.0.0:3000->3000/tcp
carpenters-web       Up (healthy)        0.0.0.0:80->8080/tcp
```

### 8.4 View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f web
```

---

## Step 9: Verify Deployment

### 9.1 Health Checks

```bash
# API health check
curl http://localhost:3000/healthz
curl http://localhost:3000/readyz

# Web health check
curl http://localhost/health
```

### 9.2 Test API

```bash
curl http://localhost:3000/api
```

Expected response:
```json
{
  "name": "Carpenters Ranking API",
  "version": "1.0.0",
  "environment": "production"
}
```

### 9.3 Access Web Application

Open your browser and visit:
- `http://YOUR_VPS_IP` (if no domain configured)
- `http://yourdomain.com` (if domain configured)

---

## Step 10: Configure Domain & SSL (Optional but Recommended)

### 10.1 Point Domain to VPS

Configure your domain's DNS A record to point to your VPS IP address.

### 10.2 Set Up Reverse Proxy with SSL

#### Option A: Using Caddy (Easiest - automatic HTTPS)

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install caddy
```

Create `/etc/caddy/Caddyfile`:
```
yourdomain.com {
    reverse_proxy localhost:80
}

api.yourdomain.com {
    reverse_proxy localhost:3000
}
```

Reload Caddy:
```bash
sudo systemctl reload caddy
```

#### Option B: Using Nginx + Certbot

```bash
sudo apt install nginx certbot python3-certbot-nginx

# Configure nginx
sudo nano /etc/nginx/sites-available/carpenters-ranking

# Add SSL certificate
sudo certbot --nginx -d yourdomain.com
```

---

## Common Commands

### Update Application (New Version)

```bash
# On local machine: build and push new images with version tag
docker build -f apps/api/Dockerfile -t YOUR_USERNAME/carpenters-api:v1.1.0 .
docker push YOUR_USERNAME/carpenters-api:v1.1.0

# On VPS: update IMAGE_TAG in .env
IMAGE_TAG=v1.1.0

# Pull and restart
docker compose pull
docker compose up -d
```

### View Logs

```bash
docker compose logs -f --tail=100
```

### Restart Services

```bash
docker compose restart
```

### Stop Application

```bash
docker compose down
```

### Stop and Remove Volumes (⚠️ Deletes uploaded files!)

```bash
docker compose down -v
```

### Access Container Shell

```bash
docker compose exec api sh
docker compose exec web sh
```

### Check Resource Usage

```bash
docker stats
```

---

## Troubleshooting

### API Container Won't Start

1. Check logs:
   ```bash
   docker compose logs api
   ```

2. Common issues:
   - Invalid `DATABASE_URL` - verify database is accessible
   - Missing environment variables - check `.env` file
   - Port 3000 already in use - change port in `docker-compose.yml`

### Database Connection Failed

1. Test database connection from VPS:
   ```bash
   docker compose run --rm api node -e "require('pg').Client({connectionString: process.env.DATABASE_URL}).connect().then(() => console.log('OK')).catch(console.error)"
   ```

2. Check firewall rules on database server
3. Verify `DATABASE_URL` format and credentials

### Web Container Shows 502 Bad Gateway

1. Check if API is healthy:
   ```bash
   docker compose ps
   curl http://localhost:3000/healthz
   ```

2. If using nginx proxy for `/api`, uncomment proxy section in `apps/web/nginx.conf`

### Uploaded Files Not Persisting

1. Verify volume mount:
   ```bash
   docker volume ls | grep uploads
   docker volume inspect carpenters-ranking_api-uploads
   ```

2. Check permissions inside container:
   ```bash
   docker compose exec api ls -la /app/apps/api/uploads
   ```

### CORS Errors in Browser

1. Verify CORS origin in `apps/api/src/index.ts` matches your frontend domain
2. Rebuild and push API image after changes
3. Check browser console for exact error

---

## Security Checklist

- [ ] Strong random secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- [ ] Database uses strong password
- [ ] `.env` file has restricted permissions (600)
- [ ] SSL/TLS configured (HTTPS)
- [ ] Firewall configured (UFW or cloud provider security groups)
- [ ] Regular backups of database and `api-uploads` volume
- [ ] Docker images scanned for vulnerabilities
- [ ] Rate limiting configured in API
- [ ] Container resource limits set

---

## Backup & Restore

### Backup Uploaded Files

```bash
# Create backup
docker run --rm -v carpenters-ranking_api-uploads:/data -v $(pwd):/backup alpine tar czf /backup/uploads-backup-$(date +%Y%m%d).tar.gz -C /data .

# Restore backup
docker run --rm -v carpenters-ranking_api-uploads:/data -v $(pwd):/backup alpine sh -c "cd /data && tar xzf /backup/uploads-backup-YYYYMMDD.tar.gz"
```

### Backup Database

```bash
# Use pg_dump from your database provider's tools
docker run --rm postgres:15-alpine pg_dump "$DATABASE_URL" > backup.sql

# Restore
docker run --rm -i postgres:15-alpine psql "$DATABASE_URL" < backup.sql
```

---

## Monitoring (Optional)

Consider setting up:
- **Uptime monitoring**: UptimeRobot, StatusCake
- **Log aggregation**: Loki, CloudWatch Logs
- **Metrics**: Prometheus + Grafana
- **Error tracking**: Sentry

---

## Support

For issues or questions:
- Check logs: `docker compose logs -f`
- Review this guide thoroughly
- Check the main README.md for development documentation

---

**Last Updated:** 2025-10-09
**Version:** 1.0.0
