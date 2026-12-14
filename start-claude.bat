@echo off
setlocal

cd /d "%~dp0"
if errorlevel 1 (
  echo Failed to change to script directory.
  pause
  exit /b 1
)

set "WT_EXE=%LOCALAPPDATA%\Microsoft\WindowsApps\wt.exe"
if not exist "%WT_EXE%" (
  echo Windows Terminal not found at %WT_EXE%
  pause
  exit /b 1
)

start "" "%WT_EXE%" -d "%cd%" powershell -NoExit -Command "claude"
