@echo off
REM GitHub Setup Script for Auth Backend
REM Run this in Command Prompt after creating a repo on GitHub

cd /d C:\Users\DELL\OneDrive\Documents\prototype

echo Initializing git repository...
git init

echo Adding all files...
git add .

echo Creating initial commit...
git commit -m "Initial commit: production-ready authentication backend with Node.js, Express, PostgreSQL, JWT, OAuth, 2FA, and RBAC"

echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo.
echo 1. Go to https://github.com/new
echo 2. Create a new repository (e.g., "auth-backend")
echo 3. DO NOT initialize with README, .gitignore, or license
echo 4. Copy the HTTPS URL from your new repo
echo 5. Run these commands below, replacing YOUR_REPO_URL:
echo.
echo    git branch -M main
echo    git remote add origin YOUR_REPO_URL
echo    git push -u origin main
echo.
echo Example:
echo    git remote add origin https://github.com/yourname/auth-backend.git
echo.
echo ========================================
pause
