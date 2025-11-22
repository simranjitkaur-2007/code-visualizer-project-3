@echo off
echo Building frontend...
call npm run build
echo Starting server...
cd backend
call npm start

