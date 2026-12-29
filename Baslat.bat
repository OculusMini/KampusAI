@echo off
rem KampusAI: yerel API/yönetim Worker'larını ve siteyi başlatır.
rem Worker pencereleri arka planda çalışır; kapatmak için Yerel-Workerlari-Durdur.bat kullanın.
title Ders Asistani
rem Indirilen kaynakta gelistirme araclari yoksa yalniz uygulama acilir.
if not exist "%~dp0node_modules\.bin\wrangler.cmd" goto site
 powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\local-workers.ps1" -Action Start
if errorlevel 1 (
  echo.
  echo Yerel API servisleri baslatilamadi. Hata ayrintisi yukarida.
  pause
  exit /b 1
)
:site
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\sunucu.ps1"
if errorlevel 1 pause
