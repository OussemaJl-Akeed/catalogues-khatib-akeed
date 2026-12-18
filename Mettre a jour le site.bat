@echo off
chcp 65001 >nul
cd /d "%~dp0"
python -X utf8 outils\build_site.py
if errorlevel 1 goto fin
if not exist ".git" goto fin
git add -A
git diff --cached --quiet
if not errorlevel 1 (
  echo Pas de changement a envoyer.
  goto fin
)
git commit -m "Mise a jour %date% %time:~0,5%"
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo Pas encore de depot GitHub configure.
  goto fin
)
git push
:fin
pause
