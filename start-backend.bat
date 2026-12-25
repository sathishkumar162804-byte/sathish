@echo off
title VASTRA Backend (Spring Boot)
set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.11"
set "PATH=%JAVA_HOME%\bin;%PATH%"

REM Update DB_PASSWORD below if your MySQL root password is different:
if "%DB_URL%"=="" set "DB_URL=jdbc:mysql://localhost:3306/myntra_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
if "%DB_USERNAME%"=="" set "DB_USERNAME=root"
if "%DB_PASSWORD%"=="" set "DB_PASSWORD=test"

echo Starting VASTRA Spring Boot REST API on http://localhost:8080 ...
cd /d "%~dp0backend"
call "C:\Users\Gokul\.gradle\wrapper\dists\gradle-9.8.2-bin\8wepis63pzuhrlfaiy04bagwu\gradle-9.8.2\bin\gradle.bat" bootRun --no-daemon
pause
