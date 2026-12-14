@echo off
chcp 65001 > nul
cd /d "%~dp0"
where node > nul 2>&1
if errorlevel 1 (
  echo Node.js가 설치되어 있지 않습니다. README의 1단계를 먼저 진행하세요.
  pause
  exit /b
)
if not exist .env copy .env.example .env > nul
start "" http://localhost:3000
node server.js
pause
