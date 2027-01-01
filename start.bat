@echo off
chcp 65001 >nul
title GeneticLab — ДНК и гены
cd /d "%~dp0"

rem Запуск dev-сервера GeneticLab на localhost:5173 (см. README.md, Quickstart)
if not exist "node_modules" (
  echo [GeneticLab] Устанавливаю зависимости: npm install ...
  call npm install
)

start "" http://localhost:5173
call npm run dev -- --port 5173 --strictPort
pause
