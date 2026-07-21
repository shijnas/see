@echo off
title Seedance Personal AI Studio

cd /d "%~dp0"

echo Starting Seedance AI Backend Server...
if exist "backend\.venv\Scripts\python.exe" (
    start "Seedance AI Backend" /min "backend\.venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8420 --cwd "%~dp0backend"
) else (
    start "Seedance AI Backend" /min python -m uvicorn app.main:app --host 127.0.0.1 --port 8420 --cwd "%~dp0backend"
)

timeout /t 3 >nul

echo Starting Seedance Personal AI Studio GUI...
npm run dev
