# Carpenters Ranking - Stop Development Servers
# This script stops all running Node.js development servers

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Stopping Development Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Find and stop Node.js processes running on ports 3000 and 5173
$apiPort = 3000
$webPort = 5173

Write-Host "Searching for processes on ports $apiPort and $webPort..." -ForegroundColor Yellow
Write-Host ""

# Function to kill process on a specific port
function Stop-ProcessOnPort {
    param (
        [int]$Port,
        [string]$Name
    )

    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        if ($connection) {
            $processId = $connection.OwningProcess
            $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "✓ Stopping $Name (PID: $processId)..." -ForegroundColor Green
                Stop-Process -Id $processId -Force
                Write-Host "  $Name stopped successfully" -ForegroundColor Green
            }
        } else {
            Write-Host "○ No process found on port $Port ($Name)" -ForegroundColor Gray
        }
    } catch {
        Write-Host "○ No process found on port $Port ($Name)" -ForegroundColor Gray
    }
}

# Stop API server
Stop-ProcessOnPort -Port $apiPort -Name "API Server"

# Stop Web server
Stop-ProcessOnPort -Port $webPort -Name "Web Server"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Done!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
