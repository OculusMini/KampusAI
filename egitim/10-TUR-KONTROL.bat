@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KampusAI 50K tur kontrolu
set "VPY=%~dp0.venv\Scripts\python.exe"
set PYTHONUTF8=1
REM Dogrulanmis ogrenci katkisi 50.000'e ulastiysa egitim turunu baslatir; ulasmadiysa sadece sayiyi yazar.
REM Yayin YAPMAZ: yeni model dagitim\ klasorune hazirlanir, yayin icin onay gerekir.
"%VPY%" scripts\tur50k.py --otomatik
pause
