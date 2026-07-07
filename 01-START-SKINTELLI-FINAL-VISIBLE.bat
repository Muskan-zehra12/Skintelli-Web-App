@echo off
title Skintelli FINAL Server - DO NOT CLOSE
cd /d "%~dp0"

echo =====================================================
echo              SKINTELLI FINAL STABLE SERVER
echo =====================================================
echo.
echo IMPORTANT:
echo Keep this black window open during demo/presentation.
echo If you close this window, login will show "Failed to fetch".
echo.

echo Checking project folders...
if not exist "backend\main.py" (
  echo ERROR: backend\main.py not found.
  echo This file must be inside:
  echo E:\update skintli\Skintelli-Web-App-Multipage
  echo.
  pause
  exit /b 1
)

if not exist "frontend" (
  echo ERROR: frontend folder not found.
  pause
  exit /b 1
)

echo.
echo Stopping old Skintelli servers on ports 8000/5173/5174/5175...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 5174 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 5175 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1

echo.
echo Checking frontend production build...
if not exist "frontend\dist\index.html" (
  echo frontend\dist not found. Building frontend now...
  cd /d "%~dp0frontend"

  if not exist "package.json" (
    echo ERROR: frontend\package.json not found.
    pause
    exit /b 1
  )

  if not exist "node_modules" (
    echo Installing frontend npm packages...
    npm install
    if errorlevel 1 (
      echo ERROR: npm install failed.
      pause
      exit /b 1
    )
  )

  echo Running npm build...
  npm run build
  if errorlevel 1 (
    echo ERROR: frontend build failed.
    pause
    exit /b 1
  )
)

cd /d "%~dp0backend"

echo.
echo Checking backend virtual environment...
if not exist "venv\Scripts\python.exe" (
  echo Creating backend venv...
  python -m venv venv
  if errorlevel 1 (
    echo ERROR: venv creation failed.
    pause
    exit /b 1
  )
)

call "venv\Scripts\activate.bat"

echo.
echo Checking backend packages...
python -c "import uvicorn, fastapi" >nul 2>&1
if errorlevel 1 (
  echo Installing backend packages...
  python -m pip install --upgrade pip
  if exist "requirements.txt" (
    python -m pip install -r requirements.txt
  ) else (
    python -m pip install fastapi uvicorn python-multipart python-dotenv pillow numpy opencv-python ultralytics google-genai
  )

  if errorlevel 1 (
    echo ERROR: backend package installation failed.
    pause
    exit /b 1
  )
)

echo.
echo Opening Skintelli browser page in 6 seconds...
start "" powershell -WindowStyle Hidden -NoProfile -ExecutionPolicy Bypass -Command "Start-Sleep -Seconds 6; Start-Process 'http://127.0.0.1:8000/login'"

echo.
echo =====================================================
echo SERVER STARTING...
echo URL: http://127.0.0.1:8000
echo Keep this black window open.
echo =====================================================
echo.

python -m uvicorn main:app --host 127.0.0.1 --port 8000

echo.
echo =====================================================
echo SERVER STOPPED OR CRASHED.
echo If login showed Failed to fetch, send screenshot of this window.
echo =====================================================
pause
