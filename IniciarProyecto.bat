@echo off
REM Arranca la API y Blazor sin pasar por el boton de Visual Studio
cd /d "%~dp0"

echo Iniciando la API...
start "API - Obligatorio.Api" cmd /k "cd /d "%~dp0Obligatorio.Api" && dotnet run --launch-profile https"

echo Esperando 20 segundos a que arranque la API...
timeout /t 20 /nobreak >nul

echo Iniciando Blazor...
start "Blazor - CiudadInteligente" cmd /k "cd /d "%~dp0CiudadInteligenteObligatorio" && dotnet run --launch-profile https"

echo Esperando 25 segundos a que arranque Blazor...
timeout /t 25 /nobreak >nul

start "" https://localhost:7270/registro
