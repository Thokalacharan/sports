@echo off
echo Starting Sports Scheduler Application...
echo.

echo Starting MongoDB...
start "MongoDB" cmd /k "mongod --dbpath C:\data\db"
timeout /t 3 /nobreak > nul

echo Starting Backend Server...
start "Backend" cmd /k "node server/index.js"
timeout /t 3 /nobreak > nul

echo Starting Frontend...
start "Frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak > nul

echo.
echo ========================================
echo Sports Scheduler is now running!
echo ========================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo.
echo Test Accounts:
echo - player1@example.com / password123
echo - player2@example.com / password123  
echo - admin@sports.com / admin123
echo.
echo Press any key to exit...
pause > nul
