<#
.SYNOPSIS
    MindBridge AI - Windows Setup Script
.DESCRIPTION
    This script automates the installation and configuration of the MindBridge AI application.
#>

param(
    [switch]$SkipBackend,
    [switch]$SkipFrontend
)

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  MindBridge AI - Windows Setup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = Split-Path $PSScriptRoot -Parent
$backendDir = Join-Path $rootDir "backend"
$frontendDir = Join-Path $rootDir "frontend"

# Check Python
Write-Host "[1/5] Checking Python..." -ForegroundColor Yellow
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "ERROR: Python not found. Please install Python 3.10+ from https://www.python.org/" -ForegroundColor Red
    exit 1
}
$pyVersion = python --version 2>&1
Write-Host "  Found: $pyVersion" -ForegroundColor Green

# Check Node
Write-Host "[2/5] Checking Node.js..." -ForegroundColor Yellow
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host "ERROR: Node.js not found. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}
$nodeVersion = node --version 2>&1
Write-Host "  Found: $nodeVersion" -ForegroundColor Green

# Setup Backend
if (-not $SkipBackend) {
    Write-Host "[3/5] Setting up Backend..." -ForegroundColor Yellow

    Push-Location $backendDir
    try {
        # Create venv if not exists
        if (-not (Test-Path "venv")) {
            Write-Host "  Creating virtual environment..." -ForegroundColor Gray
            python -m venv venv
        }

        # Activate and install dependencies
        & "venv\Scripts\activate.bat"
        Write-Host "  Installing Python dependencies..." -ForegroundColor Gray
        pip install -q -r requirements.txt

        # Create .env if not exists
        if (-not (Test-Path ".env")) {
            Write-Host "  Creating .env from template..." -ForegroundColor Gray
            Copy-Item ".env.example" ".env"
            Write-Host "  IMPORTANT: Edit .env and add your GEMINI_API_KEY!" -ForegroundColor Yellow
        }

        Write-Host "  Backend setup complete!" -ForegroundColor Green
    }
    finally {
        Pop-Location
    }
}

# Setup Frontend
if (-not $SkipFrontend) {
    Write-Host "[4/5] Setting up Frontend..." -ForegroundColor Yellow

    Push-Location $frontendDir
    try {
        Write-Host "  Installing Node dependencies..." -ForegroundColor Gray
        npm install -q

        # Create .env if not exists
        if (-not (Test-Path ".env")) {
            Write-Host "  Creating .env from template..." -ForegroundColor Gray
            Copy-Item ".env.example" ".env"
        }

        Write-Host "  Frontend setup complete!" -ForegroundColor Green
    }
    finally {
        Pop-Location
    }
}

Write-Host "[5/5] Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  To start the application:" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Terminal 1 (Backend):" -ForegroundColor White
Write-Host "    cd backend" -ForegroundColor Gray
Write-Host "    .\venv\Scripts\activate" -ForegroundColor Gray
Write-Host "    python app.py" -ForegroundColor Gray
Write-Host ""
Write-Host "  Terminal 2 (Frontend):" -ForegroundColor White
Write-Host "    cd frontend" -ForegroundColor Gray
Write-Host "    npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "  Then open: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "  NOTE: Add your GEMINI_API_KEY to backend\.env for AI features!" -ForegroundColor Yellow
Write-Host ""
