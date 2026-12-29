@echo off
setlocal
set "DEVROOT=%~dp0"
set "DEVTOOLS=%DEVROOT%.devtools"
set "JAVA_HOME=%DEVTOOLS%\jdk-21.0.13.1+2"
set "ANDROID_HOME=%DEVTOOLS%\android-sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "ANDROID_USER_HOME=%DEVTOOLS%\android-settings"
set "GRADLE_USER_HOME=%DEVTOOLS%\gradle-cache"
set "npm_config_cache=%DEVTOOLS%\npm-cache"
set "PATH=%DEVTOOLS%\node-v24.22.3-win-x64;%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%DEVTOOLS%\gradle-8.11.1\bin;%PATH%"
cd /d "%DEVROOT%"
echo KampusAI 1.94.0 gelistirme terminali. PATH yalnizca bu pencere icin ayarlandi.
node --version
call npm --version
java -version
"%ComSpec%" /k
