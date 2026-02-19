# DocHub local setup script (PowerShell)
# Run from project root: .\setup-local.ps1
# 1. Creates .env from .env.example if missing
# 2. Reminds you to create the DB and run docs/schema.sql in DBeaver

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

Write-Host "DocHub local setup" -ForegroundColor Cyan
Write-Host ""

$envPath = Join-Path $root ".env"
$examplePath = Join-Path $root ".env.example"

if (-not (Test-Path $examplePath)) {
    Write-Host "ERROR: .env.example not found in project root." -ForegroundColor Red
    exit 1
}

if (Test-Path $envPath) {
    Write-Host ".env already exists. Skipping copy." -ForegroundColor Yellow
} else {
    Copy-Item $examplePath $envPath
    Write-Host "Created .env from .env.example." -ForegroundColor Green
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Create database 'docshub' (in DBeaver or: psql -U postgres -c \"CREATE DATABASE docshub;\")"
Write-Host "  2. In DBeaver, connect to 'docshub' and run the script: docs\schema.sql"
Write-Host "  3. Edit .env and set DATABASE_URL (user, password, host, port, database)"
Write-Host "     Example: DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/docshub"
Write-Host "  4. Run: npm install && npm run dev"
Write-Host ""
Write-Host "Full guide: docs\SETUP_LOCAL.md" -ForegroundColor Cyan
