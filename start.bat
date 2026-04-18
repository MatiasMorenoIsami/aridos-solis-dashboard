@echo off
REM ============================================================
REM  Aridos Solis - Dashboard Operacional
REM  Script de inicio rapido para Windows
REM ============================================================

cd /d "%~dp0"

echo.
echo ============================================================
echo   ARIDOS SOLIS - Dashboard Operacional
echo ============================================================
echo.

IF NOT EXIST "backend\node_modules" (
  echo [1/3] Instalando dependencias del backend...
  cd backend
  call npm install
  cd ..
) ELSE (
  echo [1/3] Backend listo.
)

IF NOT EXIST "frontend\node_modules" (
  echo [2/3] Instalando dependencias del frontend...
  cd frontend
  call npm install
  cd ..
) ELSE (
  echo [2/3] Frontend listo.
)

IF NOT EXIST "backend\data\aridos.db" (
  echo [3/3] Creando base de datos y datos de ejemplo...
  cd backend
  call npm run seed
  cd ..
) ELSE (
  echo [3/3] Base de datos existente detectada.
)

echo.
echo ============================================================
echo   Iniciando sistema...
echo   Backend:  http://localhost:4000
echo   Frontend: http://localhost:5173
echo ============================================================
echo.

REM Obtener IP de la red local (para compartir en LAN)
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  echo   Red local (LAN): http://%%a:5173
  goto :ipdone
)
:ipdone
echo.

call npx concurrently -k -n BACK,FRONT -c blue,green "npm run dev --prefix backend" "npm run dev --prefix frontend"
