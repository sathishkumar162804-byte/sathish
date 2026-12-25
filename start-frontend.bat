@echo off
title VASTRA Frontend (React + Vite)
echo Starting VASTRA React Storefront on http://localhost:5173 ...
cd /d "%~dp0frontend"
call npm.cmd run dev
pause
