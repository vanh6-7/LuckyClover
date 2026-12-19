@echo off
chcp 65001 >nul
echo ============================================
echo   DONG GOI HAM CO BON LA THANH FILE .EXE
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] Chua cai Node.js! Hay tai tai https://nodejs.org roi thu lai.
  pause
  exit /b 1
)

echo [1/3] Dang cai dat thu vien web...
call npm install
if errorlevel 1 goto :error

echo [2/3] Dang bien dich game...
call npm run build
if errorlevel 1 goto :error

call node scripts/generate-patch-manifest.mjs
if errorlevel 1 goto :error

echo [3/3] Dang dong goi Windows .exe (Portable)...
call npm install --no-save electron@^35.0.0 electron-builder@^26.0.0
if errorlevel 1 goto :error

call npx electron-builder --win portable --config electron-builder.json
if errorlevel 1 goto :error

echo.
echo [THANH CONG] File .exe da nam trong thu muc: release\HamCoBonLa-Portable.exe
explorer release
pause
exit /b 0

:error
echo.
echo [LOI] Qua trinh dong goi bi gian doan. Kiem tra thong bao loi o tren.
pause
exit /b 1
