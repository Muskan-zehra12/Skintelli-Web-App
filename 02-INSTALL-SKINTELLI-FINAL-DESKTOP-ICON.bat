@echo off
title Install Skintelli FINAL Desktop Icon
cd /d "%~dp0"

echo Creating clean final desktop icon...

powershell -NoProfile -ExecutionPolicy Bypass -Command "$WshShell = New-Object -ComObject WScript.Shell; $Desktop = [Environment]::GetFolderPath('Desktop'); $Shortcut = $WshShell.CreateShortcut((Join-Path $Desktop 'Skintelli FINAL.lnk')); $Shortcut.TargetPath = (Join-Path (Get-Location) '01-START-SKINTELLI-FINAL-VISIBLE.bat'); $Shortcut.WorkingDirectory = (Get-Location).Path; if (Test-Path (Join-Path (Get-Location) 'skintelli.ico')) { $Shortcut.IconLocation = (Join-Path (Get-Location) 'skintelli.ico') }; $Shortcut.Save()"

echo.
echo SUCCESS: Desktop shortcut created: Skintelli FINAL
echo.
echo Use ONLY this icon for final demo.
echo Keep the black server window open when it starts.
echo.
pause
