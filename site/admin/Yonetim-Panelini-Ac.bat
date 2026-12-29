@echo off
powershell.exe -NoLogo -NoProfile -File "%~dp0Yonetim-Giris.ps1"
if errorlevel 1 pause
