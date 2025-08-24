# ===================================================================
#  PowerShell Script to Install Node.js (LTS) and PostgreSQL
# ===================================================================

# Step 1: Check for Administrator Privileges
if (-Not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Warning "Administrator privileges are required. Please re-run this script as an Administrator."
    # Relaunch the script as an administrator
    Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit
}

Write-Host "Running with Administrator privileges. Starting setup..." -ForegroundColor Green

# Step 2: Install Chocolatey Package Manager (if not already installed)
if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "Chocolatey not found. Installing now..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
} else {
    Write-Host "Chocolatey is already installed." -ForegroundColor Cyan
}

# Step 3: Install Node.js LTS (Long-Term Support version)
Write-Host "Installing Node.js LTS... This might take a few minutes." -ForegroundColor Yellow
choco install nodejs-lts -y --force

# Step 4: Install PostgreSQL
Write-Host "Installing PostgreSQL... This might take a few minutes." -ForegroundColor Yellow
# This will install the database server and the psql command-line tool.
choco install postgresql15 -y --force

# Step 5: Final Instructions
Write-Host "================================================================" -ForegroundColor Green
Write-Host "✅ Installation Complete!" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Write-Host "IMPORTANT NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. You MUST close and re-open this PowerShell window to use the new commands (node, npm, psql)."
Write-Host "2. You need to initialize the PostgreSQL database. Follow the manual steps for 'Post-Installation Setup' for PostgreSQL."
Write-Host "================================================================"