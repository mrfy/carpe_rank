# CarpentersRanking - Build and Push Docker Images
# This script builds both API and Web images and pushes them to your container registry

# Stop on any error
$ErrorActionPreference = "Stop"

# Function to print colored messages
function Print-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Green
}

function Print-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Print-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

# Check if .env.production exists
if (-not (Test-Path ".env.production")) {
    Print-Error ".env.production file not found!"
    Print-Info "Please copy .env.production.example to .env.production and configure it."
    exit 1
}

# Load environment variables from .env.production
Get-Content ".env.production" | ForEach-Object {
    if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
        $name = $matches[1].Trim()
        $value = $matches[2].Trim()
        [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

$DOCKER_REGISTRY = $env:DOCKER_REGISTRY
$IMAGE_TAG = $env:IMAGE_TAG

# Validate required variables
if ([string]::IsNullOrEmpty($DOCKER_REGISTRY) -or $DOCKER_REGISTRY -eq "your-registry") {
    Print-Error "DOCKER_REGISTRY is not set in .env.production"
    Print-Info "Please set your registry (e.g., docker.io/yourusername or ghcr.io/yourorg)"
    exit 1
}

if ([string]::IsNullOrEmpty($IMAGE_TAG)) {
    $IMAGE_TAG = "latest"
    Print-Warning "IMAGE_TAG not set, using 'latest'"
}

# Define image names
$API_IMAGE = "$DOCKER_REGISTRY/carpenters-api:$IMAGE_TAG"
$WEB_IMAGE = "$DOCKER_REGISTRY/carpenters-web:$IMAGE_TAG"

Print-Info "Building and pushing Docker images..."
Print-Info "Registry: $DOCKER_REGISTRY"
Print-Info "Tag: $IMAGE_TAG"
Write-Host ""

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Print-Error "Docker is not running. Please start Docker and try again."
    exit 1
}

# Build API image
Print-Info "Building API image..."
docker build -f apps/api/Dockerfile -t $API_IMAGE .

if ($LASTEXITCODE -eq 0) {
    Print-Info "✓ API image built successfully"
} else {
    Print-Error "Failed to build API image"
    exit 1
}

Write-Host ""

# Build Web image
Print-Info "Building Web image..."
docker build -f apps/web/Dockerfile -t $WEB_IMAGE .

if ($LASTEXITCODE -eq 0) {
    Print-Info "✓ Web image built successfully"
} else {
    Print-Error "Failed to build Web image"
    exit 1
}

Write-Host ""

# Push images
Print-Info "Pushing images to registry..."
Write-Host ""

Print-Info "Pushing API image..."
docker push $API_IMAGE

if ($LASTEXITCODE -eq 0) {
    Print-Info "✓ API image pushed successfully"
} else {
    Print-Error "Failed to push API image"
    Print-Warning "Make sure you're logged in: docker login"
    exit 1
}

Write-Host ""

Print-Info "Pushing Web image..."
docker push $WEB_IMAGE

if ($LASTEXITCODE -eq 0) {
    Print-Info "✓ Web image pushed successfully"
} else {
    Print-Error "Failed to push Web image"
    exit 1
}

Write-Host ""
Print-Info "========================================="
Print-Info "✓ All images built and pushed successfully!"
Print-Info "========================================="
Write-Host ""
Print-Info "Images:"
Print-Info "  API: $API_IMAGE"
Print-Info "  Web: $WEB_IMAGE"
Write-Host ""
Print-Info "Next steps:"
Print-Info "1. Copy docker-compose.prod.yml to your VPS"
Print-Info "2. Copy .env.production to your VPS as .env"
Print-Info "3. Run: docker compose pull && docker compose up -d"
Write-Host ""
