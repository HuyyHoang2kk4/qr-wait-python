@echo off
title QR-Wait Launcher (Backend + Frontend)
setlocal

set "ROOT_DIR=%~dp0"
set "BE_DIR=%ROOT_DIR%backend"
set "FE_DIR=%ROOT_DIR%frontend"

echo ==================================================
echo   KHOI DONG DU AN QR-WAIT (BACKEND + FRONTEND)
echo ==================================================

REM 1. Kiem tra thu vien Backend (.venv)
if not exist "%BE_DIR%\.venv\Scripts\uvicorn.exe" (
    echo [Loi] Chua thay .venv trong backend! Hay cai thu vien backend truoc.
    pause
    exit /b 1
)

REM 2. Tim lenh npm hoac dung D:\node.exe + npm-cli.js
where npm >nul 2>nul
if %ERRORLEVEL%==0 (
    set "USE_NPM=1"
) else if exist "D:\node.exe" if exist "D:\node_modules\npm\bin\npm-cli.js" (
    set "USE_NPM=0"
) else (
    echo [Loi] Khong tim thay Node.js / npm tren may!
    pause
    exit /b 1
)

REM 3. Neu frontend chua co node_modules thi tu dong cai dat lan dau
if not exist "%FE_DIR%\node_modules" (
    echo [Frontend] Chua co node_modules, dang chay npm install...
    pushd "%FE_DIR%"
    if "%USE_NPM%"=="1" (
        call npm install
    ) else (
        "D:\node.exe" "D:\node_modules\npm\bin\npm-cli.js" install
    )
    popd
)

REM 4. Bat cua so Backend (FastAPI - cong 8000)
echo [1/2] Dang bat Backend FastAPI tai http://127.0.0.1:8000 ...
pushd "%BE_DIR%"
start "QR-Wait Backend (8000)" cmd /k ".venv\Scripts\uvicorn.exe app.main:app --reload --port 8000"
popd

REM 5. Bat cua so Frontend (React Vite - cong 5173)
echo [2/2] Dang bat Frontend React tai http://localhost:5173 ...
pushd "%FE_DIR%"
if "%USE_NPM%"=="1" (
    start "QR-Wait Frontend (5173)" cmd /k "npm run dev"
) else (
    start "QR-Wait Frontend (5173)" cmd /k "D:\node.exe D:\node_modules\npm\bin\npm-cli.js run dev"
)
popd

REM 6. Cho 3 giay roi mo trinh duyet
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"
start "" "http://127.0.0.1:8000/docs"

echo.
echo Da mo 2 cua so Backend va Frontend!
echo Muon tat server: dong 2 cua so den do hoac bam Ctrl + C trong tung cua so.
endlocal
