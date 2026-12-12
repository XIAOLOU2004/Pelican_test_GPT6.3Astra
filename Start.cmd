@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if not errorlevel 1 (
  node.exe 09_Scripts\serve.mjs --open
) else (
  powershell.exe -NoProfile -Command "$app = Get-AppxPackage -Name '*CodexPrimaryRuntime*' | Select-Object -First 1; if ($app) { $n=Join-Path $app.InstallLocation 'dependencies\node\bin\node.exe'; if(Test-Path -LiteralPath $n) { & $n '09_Scripts/serve.mjs' --open; exit } }; Write-Host 'Node.js 20+ required. See README.md'"
)
pause
