@echo off
cd /d "%~dp0"
set "runtime=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not exist "%runtime%" set "runtime=node.exe"
curl.exe -fsS --max-time 2 http://192.168.1.62:17370/ -o NUL
if not errorlevel 1 (
 echo Already running: http://192.168.1.62:17370/
 pause
 exit /b 0
)
"%runtime%" lan.cjs
if errorlevel 1 pause
