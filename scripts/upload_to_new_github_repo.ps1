# Upload VetGuard AI market-ready source to a new or existing GitHub repository.
# Run this in PowerShell from the extracted project folder.

$RepoUrl = Read-Host "Paste GitHub repository URL, e.g. https://github.com/Moscolinuxx/vetguard-ai-market-ready.git"

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "Git is not installed or not available in PATH." -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit
}

if (-not (Test-Path "frontend") -or -not (Test-Path "backend")) {
  Write-Host "Run this script from the project root folder that contains frontend and backend." -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit
}

git init
git branch -M main
git remote remove origin 2>$null
git remote add origin $RepoUrl
git add -A
git commit -m "Initial commit: VetGuard AI market-ready app"
git push -u origin main --force

Write-Host "Upload complete. Refresh your GitHub repository." -ForegroundColor Green
Read-Host "Press Enter to close"
