@echo off
echo Starting AI Disaster Management System...

REM Start the FastAPI backend
echo Starting Backend...
start "AI Disaster Backend" cmd /k "cd backend && call .venv\Scripts\activate.bat && uvicorn main:app --reload"

REM Start the React frontend
echo Starting Frontend...
start "AI Disaster Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Both services are starting in separate windows.
echo You can close this window now.
pause
