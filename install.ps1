# Carpenters Ranking - Install Dependencies
# This script installs node_modules for both API and Web projects

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installing Dependencies" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
    Write-Host "✓ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installing API Dependencies" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "$PSScriptRoot\apps\api"
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "✗ API dependencies installation failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✓ API dependencies installed successfully" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installing Web Dependencies" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "$PSScriptRoot\apps\web"
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "✗ Web dependencies installation failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✓ Web dependencies installed successfully" -ForegroundColor Green
Write-Host ""

# Return to root
Set-Location $PSScriptRoot

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Setup .env files (see README.md)" -ForegroundColor White
Write-Host "2. Setup database: cd apps/api && npx drizzle-kit push" -ForegroundColor White
Write-Host "3. Run development: .\start-dev.ps1" -ForegroundColor White
Write-Host ""
