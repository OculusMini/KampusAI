@echo off
title KampusAI Yerel Servisleri
powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\local-workers.ps1" -Action Stop
if errorlevel 1 pause
