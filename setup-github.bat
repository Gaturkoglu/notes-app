@echo off
cd /d "%~dp0"
echo ================================================
echo   Notes App - GitHub Setup
echo ================================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git is not installed!
    echo Please download and install Git from: https://git-scm.com/download/win
    echo Then run this file again.
    pause
    exit /b
)

echo Git is installed. Good!
echo.

REM Initialize git if not already done
if not exist ".git" (
    echo Initializing git...
    git init
    git branch -M main
) else (
    echo Git already initialized.
)

echo.
echo ================================================
echo  STEP 1: Enter your GitHub username
echo ================================================
set /p USERNAME="GitHub username: "

echo.
echo ================================================
echo  STEP 2: Enter your GitHub repository name
echo  (must match exactly what you created on GitHub)
echo ================================================
set /p REPONAME="Repository name (e.g. notes-app): "

echo.
echo Adding all files...
git add .

echo.
echo Creating first commit...
git commit -m "Initial commit - Notes App"

echo.
echo Connecting to GitHub...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/%USERNAME%/%REPONAME%.git

echo.
echo Pushing to GitHub...
git push -u origin main

echo.
if errorlevel 1 (
    echo ================================================
    echo  ERROR: Push failed. Possible reasons:
    echo  1. Wrong username or repo name
    echo  2. Repo doesn't exist on GitHub yet
    echo  3. You need to log in - a browser window may open
    echo ================================================
) else (
    echo ================================================
    echo  SUCCESS! Your code is now on GitHub!
    echo
    echo  Now go to vercel.com and:
    echo  1. Click "Add New Project"
    echo  2. Import your "%REPONAME%" repo
    echo  3. Click Deploy
    echo ================================================
)

echo.
pause
