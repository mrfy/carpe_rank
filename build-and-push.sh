#!/bin/bash

# CarpentersRanking - Build and Push Docker Images
# This script builds both API and Web images and pushes them to your container registry

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    print_error ".env.production file not found!"
    print_info "Please copy .env.production.example to .env.production and configure it."
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env.production | xargs)

# Validate required variables
if [ -z "$DOCKER_REGISTRY" ] || [ "$DOCKER_REGISTRY" = "your-registry" ]; then
    print_error "DOCKER_REGISTRY is not set in .env.production"
    print_info "Please set your registry (e.g., docker.io/yourusername or ghcr.io/yourorg)"
    exit 1
fi

if [ -z "$IMAGE_TAG" ]; then
    IMAGE_TAG="latest"
    print_warning "IMAGE_TAG not set, using 'latest'"
fi

# Define image names
API_IMAGE="${DOCKER_REGISTRY}/carpenters-api:${IMAGE_TAG}"
WEB_IMAGE="${DOCKER_REGISTRY}/carpenters-web:${IMAGE_TAG}"

print_info "Building and pushing Docker images..."
print_info "Registry: $DOCKER_REGISTRY"
print_info "Tag: $IMAGE_TAG"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

# Build API image
print_info "Building API image..."
docker build -f apps/api/Dockerfile -t "$API_IMAGE" .

if [ $? -eq 0 ]; then
    print_info "✓ API image built successfully"
else
    print_error "Failed to build API image"
    exit 1
fi

echo ""

# Build Web image
print_info "Building Web image..."
docker build -f apps/web/Dockerfile -t "$WEB_IMAGE" .

if [ $? -eq 0 ]; then
    print_info "✓ Web image built successfully"
else
    print_error "Failed to build Web image"
    exit 1
fi

echo ""

# Push images
print_info "Pushing images to registry..."
echo ""

print_info "Pushing API image..."
docker push "$API_IMAGE"

if [ $? -eq 0 ]; then
    print_info "✓ API image pushed successfully"
else
    print_error "Failed to push API image"
    print_warning "Make sure you're logged in: docker login"
    exit 1
fi

echo ""

print_info "Pushing Web image..."
docker push "$WEB_IMAGE"

if [ $? -eq 0 ]; then
    print_info "✓ Web image pushed successfully"
else
    print_error "Failed to push Web image"
    exit 1
fi

echo ""
print_info "========================================="
print_info "✓ All images built and pushed successfully!"
print_info "========================================="
echo ""
print_info "Images:"
print_info "  API: $API_IMAGE"
print_info "  Web: $WEB_IMAGE"
echo ""
print_info "Next steps:"
print_info "1. Copy docker-compose.prod.yml to your VPS"
print_info "2. Copy .env.production to your VPS as .env"
print_info "3. Run: docker compose pull && docker compose up -d"
echo ""
