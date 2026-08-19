@echo off
echo ========================================
echo    ResumePro - Resume & Portfolio Builder
echo ========================================
echo.

cd /d "D:\NEW RESUME WEB"

echo Installing dependencies (if needed)...
npm install >nul 2>&1

echo.
echo Starting server on port 5000...
echo.
echo Server will be available at:
echo ://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.

npm starthttp