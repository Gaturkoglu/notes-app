@echo off
cd /d "%~dp0"
echo Pushing update to GitHub...
git add src/components/layout/Sidebar.tsx
git commit -m "Feature: add/delete subcategories in sidebar"
git push origin main
echo.
if errorlevel 1 (
    echo ERROR: Push failed. Check your internet connection.
) else (
    echo SUCCESS! Vercel will redeploy in about 1 minute.
)
echo.
pause
