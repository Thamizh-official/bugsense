@echo off
title BugSense - Create Desktop Shortcut
echo =======================================================
echo   BugSense Desktop Shortcut Creator
echo =======================================================
echo.

:: Get current folder path (relative to the batch script location)
set "SCRIPT_DIR=%~dp0"

echo [INFO] Creating shortcut on your Desktop...

:: Run PowerShell command to dynamically find the current user's desktop path and create the shortcut
powershell -Command "$WshShell = New-Object -ComObject WScript.Shell; $Desktop = [Environment]::GetFolderPath('Desktop'); $Shortcut = $WshShell.CreateShortcut(\"$Desktop\BugSense.lnk\"); $Shortcut.TargetPath = \"cmd.exe\"; $Shortcut.Arguments = \"/c cd /d \"\"%SCRIPT_DIR%\"\" && start_bugsense.bat\"; $Shortcut.WorkingDirectory = \"%SCRIPT_DIR%\"; $Shortcut.IconLocation = \"cmd.exe\"; $Shortcut.Save()"

if %errorlevel% equ 0 (
    echo [SUCCESS] Shortcut created on your Desktop!
    echo You can now launch BugSense directly from your Desktop screen.
) else (
    echo [ERROR] Failed to create shortcut.
)
echo.
pause
