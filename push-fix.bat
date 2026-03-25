@echo off
cd /d "%~dp0"
echo Pushing TypeScript fix to GitHub...
git add tsconfig.json
git commit -m "Fix: add vite/client types for import.meta.env"
git push origin main
echo.
if errorlevel 1 (
    echo ERROR: Push failed. Check your internet connection.
) else (
    echo SUCCESS! Vercel will redeploy in ~1 minute.
    echo Check vercel.com for your live URL.
)
echo.
pause
