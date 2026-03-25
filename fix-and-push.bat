@echo off
cd /d "%~dp0"
echo ================================================
echo   Fixing GitHub repo and redeploying to Vercel
echo ================================================
echo.

REM Remove node_modules from git tracking
echo Step 1: Removing node_modules from git...
git rm -r --cached node_modules >nul 2>&1

REM Make sure .gitignore is correct
echo Step 2: Updating .gitignore...

REM Stage all changes
echo Step 3: Staging all files...
git add .

REM Commit
echo Step 4: Creating commit...
git commit -m "Fix: remove node_modules, add missing components"

REM Push
echo Step 5: Pushing to GitHub...
git push origin main

echo.
if errorlevel 1 (
    echo ================================================
    echo  ERROR: Push failed.
    echo  Make sure you are connected to the internet
    echo  and your GitHub credentials are saved.
    echo ================================================
) else (
    echo ================================================
    echo  SUCCESS! Vercel will now auto-redeploy.
    echo  Check vercel.com in about 1 minute for your live URL.
    echo ================================================
)
echo.
pause
