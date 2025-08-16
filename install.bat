@echo off
echo ========================================
echo SmartLocator Chrome Extension Installer
echo ========================================
echo.
echo This script will help you install the SmartLocator extension.
echo.

echo Step 1: Opening diagnostic tool...
start diagnose.html

echo Step 2: Opening icon generator...
start create-icons.html

echo Step 3: Opening test popup...
start test-popup.html

echo.
echo ========================================
echo Installation Steps:
echo ========================================
echo 1. Open diagnose.html to check your files
echo 2. Open create-icons.html to generate icons
echo 3. Download all 4 icon files (16, 32, 48, 128)
echo 4. Place the downloaded icons in the icons/ folder
echo 5. Open Chrome and go to chrome://extensions/
echo 6. Enable Developer mode
echo 7. Click "Load unpacked" and select this folder
echo 8. Test the extension on any website
echo.
echo For detailed instructions, see INSTALLATION.md
echo For troubleshooting, see TROUBLESHOOTING.md
echo.
pause
