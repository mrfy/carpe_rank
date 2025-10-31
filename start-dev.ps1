# Start development servers for both API and Web using Nx

Write-Host "Starting CarpentersRanking development servers..." -ForegroundColor Green

# Build shared library first
Write-Host "Building shared library..." -ForegroundColor Yellow
npx nx build @carpenters-ranking/shared

# Start API server in new window
Write-Host "Starting API server on port 3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx nx serve @carpenters-ranking-nx/api"

# Wait a bit for API to start
Start-Sleep -Seconds 2

# Start Web server in new window
Write-Host "Starting Web server on port 5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx nx serve @carpenters-ranking-nx/web"

Write-Host "`nDevelopment servers started!" -ForegroundColor Green
Write-Host "API: http://localhost:3000" -ForegroundColor White
Write-Host "Web: http://localhost:5173" -ForegroundColor White
Write-Host "`nPress any key to exit this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
