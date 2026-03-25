@echo off
cd /d "%~dp0"
echo ================================
echo  Pushing latest code to GitHub
echo ================================
git add .
git commit -m "Fix mobile layout - full screen editor, back button, sync"
git push origin main
echo.
echo ================================
echo  Done! Vercel will auto-deploy.
echo  Check vercel.com in ~1 minute.
echo ================================
pause
