<#
.SYNOPSIS
    MindBridge AI - Windows Startup Script
.DESCRIPTION
    Starts both the backend and frontend servers simultaneously.
#>

param(
    [switch]$BackendOnly,
    [switch]$FrontendOnly
)

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  MindBridge AI - Starting..." -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = Split-Path $PSScriptRoot -Parent
$backendDir = Join-Path $rootDir "backend"
$frontendDir = Join-Path $rootDir "frontend"

# Start Backend
if (-not $FrontendOnly) {
    Write-Host "Starting Backend on http://127.0.0.1:5000..." -ForegroundColor Yellow
    $backendProc = Start-Process -FilePath "cmd" -ArgumentList "/c", "`"$backendDir\venv\Scripts\activate.bat`" && python app.py" -WorkingDirectory $backendDir -PassThru -WindowStyle Minimized
    Start-Sleep -Seconds 3
}

# Start Frontend
if (-not $BackendOnly) {
    Write-Host "Starting Frontend on http://localhost:5173..." -ForegroundColor Yellow
    $frontendProc = Start-Process -FilePath "cmd" -ArgumentList "/c", "npm run dev" -WorkingDirectory $frontendDir -PassThru -WindowStyle Minimized
    Start-Sleep -Seconds 5
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Both servers started!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  Backend:  http://127.0.0.1:5000" -ForegroundColor White
Write-Host "  Health:   http://127.0.0.1:5000/api/system/health" -ForegroundColor White
Write-Host ""
Write-Host "  Press Ctrl+C in each terminal to stop." -ForegroundColor Yellow
Write-Host ""

# Open browser
Start-Process "http://localhost:5173"
