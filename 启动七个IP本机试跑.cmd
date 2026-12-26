@echo off
cd /d "%~dp0"
for /d %%D in (IP*) do if exist "%%D\launch-local.cjs" cd /d "%%D"
set "runtime=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not exist "%runtime%" set "runtime=node.exe"
"%runtime%" launch-local.cjs
if errorlevel 1 pause

