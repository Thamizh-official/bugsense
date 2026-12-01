@echo off
title BugSense - Copy to PC Local Drive
echo =======================================================
echo   BugSense Local PC Installer
echo =======================================================
echo.

:: Get current folder path of this batch script (source folder)
set "SOURCE_DIR=%~dp0"
set "DEST_DIR=%USERPROFILE%\Desktop\BugSense"

echo [INFO] Copying BugSense files from Pen Drive to PC Desktop...
echo Source: %SOURCE_DIR%
echo Destination: %DEST_DIR%
echo.

:: Copy the folder to the local PC Desktop
xcopy "%SOURCE_DIR%*" "%DEST_DIR%\" /E /I /H /Y

if %errorlevel% equ 0 (
    echo.
    echo [SUCCESS] Files copied successfully to local Desktop!
    
    echo [INFO] Creating desktop shortcut...
    powershell -Command "$WshShell = New-Object -ComObject WScript.Shell; $Desktop = [Environment]::GetFolderPath('Desktop'); $Shortcut = $WshShell.CreateShortcut(\"$Desktop\BugSense.lnk\"); $Shortcut.TargetPath = \"cmd.exe\"; $Shortcut.Arguments = \"/c cd /d \"\"%DEST_DIR%\"\" && start_bugsense.bat\"; $Shortcut.WorkingDirectory = \"%DEST_DIR%\"; $Shortcut.IconLocation = \"cmd.exe\"; $Shortcut.Save()"
    
    echo [SUCCESS] Shortcut 'BugSense' created on Desktop!
    echo.
    echo [INFO] Starting BugSense from local drive...
    cd /d "%DEST_DIR%"
    call start_bugsense.bat
) else (
    echo [ERROR] Failed to copy files to PC.
)
pause
