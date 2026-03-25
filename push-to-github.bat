@echo off
cd /d "%~dp0"
echo ================================
echo  Pushing latest code to GitHub
echo ================================
echo.
git add .
git status
echo.
git commit -m "Add search, categories, subcategories, due dates, delete"
echo.
git push origin main
echo.
echo ================================
echo  Done! Vercel will auto-deploy.
echo  Check vercel.com in ~1 minute.
echo ================================
pause
