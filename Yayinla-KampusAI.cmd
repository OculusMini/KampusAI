@echo off
setlocal
cd /d "%~dp0"
set "RELEASE_NODE=%~dp0.devtools\node-v24.22.3-win-x64\node.exe"
if not exist "%RELEASE_NODE%" (
  echo Yerel Node.js bulunamadi: "%RELEASE_NODE%"
  echo .devtools kurulumunu tamamlayip bu dosyayi yeniden ac.
  pause
  exit /b 9009
)
if not exist "%~dp0tools\yayinla-yerel.mjs" (
  echo Yayin dogrulama komutu bulunamadi: "%~dp0tools\yayinla-yerel.mjs"
  pause
  exit /b 2
)
set "UI_LAYOUT_AUDIT=1"
echo KampusAI %RELEASE_NODE% ile test, paket dogrulamasi ve yayin akisi baslatiliyor.
"%RELEASE_NODE%" tools\yayinla-yerel.mjs %*
set "RELEASE_EXIT=%ERRORLEVEL%"
if not "%RELEASE_EXIT%"=="0" echo Yayin tamamlanamadi. Yukaridaki son hata hangi adimin durdugunu gosterir.
pause
exit /b %RELEASE_EXIT%
