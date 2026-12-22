@echo off
cd /d "%~dp0"
echo Pushing to GitHub...
git add .
git commit -m "Complete menu integration"
git push origin main
echo Done!
pause
