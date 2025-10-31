# Stop all development servers

Write-Host "Stopping all CarpentersRanking development servers..." -ForegroundColor Yellow

# Stop node processes (API - tsx watch)
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "Stopping Node.js processes..." -ForegroundColor Cyan
    $nodeProcesses | Stop-Process -Force
    Write-Host "Node.js processes stopped" -ForegroundColor Green
} else {
    Write-Host "No Node.js processes found" -ForegroundColor Gray
}

# Stop Vite dev server processes
$viteProcesses = Get-Process -Name "vite*" -ErrorAction SilentlyContinue
if ($viteProcesses) {
    Write-Host "Stopping Vite processes..." -ForegroundColor Cyan
    $viteProcesses | Stop-Process -Force
    Write-Host "Vite processes stopped" -ForegroundColor Green
} else {
    Write-Host "No Vite processes found" -ForegroundColor Gray
}

Write-Host "`nAll development servers stopped!" -ForegroundColor Green
