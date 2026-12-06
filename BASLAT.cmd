@echo off
setlocal
cd /d "%~dp0"
set "PUSULA_NODE=node"
where node >nul 2>nul
if errorlevel 1 for /d %%D in ("C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%~fD\dependencies\node\bin\node.exe" set "PUSULA_NODE=%%~fD\dependencies\node\bin\node.exe"
if not exist "out\index.html" (
 echo Once kurulum ve build gerekiyor. README.md dosyasina bakin.
 pause
 exit /b 1
)
start "" "http://localhost:3000"
"%PUSULA_NODE%" scripts\preview.mjs
pause
