# SmartLocator Chrome Extension - Troubleshooting Guide

## Popup Not Visible or Not Working

### 1. Check Extension Installation
- Go to `chrome://extensions/`
- Make sure SmartLocator is enabled (toggle switch is ON)
- Check if there are any error messages in red
- Click "Reload" if the extension shows an error

### 2. Test Popup Locally
- Open `test-popup.html` in your browser to verify the popup styling works
- This will help identify if the issue is with the popup itself or the extension loading

### 3. Check Console for Errors
- Right-click on the extension icon
- Select "Inspect popup"
- Check the Console tab for any JavaScript errors
- Common errors and solutions:

#### Error: "Cannot read property of null"
- **Cause**: DOM elements not found
- **Solution**: The popup.js has been updated with null checks

#### Error: "chrome.storage is not defined"
- **Cause**: Extension permissions issue
- **Solution**: Check manifest.json permissions

#### Error: "chrome.tabs is not defined"
- **Cause**: Missing permissions
- **Solution**: Ensure `activeTab` permission is in manifest.json

### 4. Verify Manifest File
Make sure your `manifest.json` contains:
```json
{
  "permissions": [
    "activeTab",
    "storage",
    "scripting"
  ],
  "host_permissions": [
    "<all_urls>"
  ]
}
```

### 5. Check File Structure
Ensure all required files exist:
```
nextgenlocator/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── content.js
├── content.css
├── background.js
├── options.html
├── options.js
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

### 6. Icon Issues
If you see a broken icon:
- Make sure all icon files exist in the `icons/` folder
- Icons should be actual PNG images (not text files)
- Download proper icons from Flaticon.com as suggested

### 7. Popup Size Issues
If the popup appears cut off:
- The CSS has been optimized for Chrome extension popup dimensions
- Popup width: 400px, height: 600px max
- Content is scrollable if it exceeds the height

### 8. Theme Issues
If dark/light theme doesn't work:
- Check if CSS variables are loading properly
- Verify Font Awesome icons are loading
- Check browser console for CSS errors

### 9. Content Script Issues
If inspect mode doesn't work:
- Make sure you're on a webpage (not chrome:// pages)
- Check if content script is injected (look for SmartLocator elements)
- Verify the page allows content scripts

### 10. Common Solutions

#### Reload Extension
1. Go to `chrome://extensions/`
2. Find SmartLocator
3. Click the "Reload" button
4. Try clicking the extension icon again

#### Clear Browser Cache
1. Press `Ctrl+Shift+Delete`
2. Clear cached images and files
3. Reload the extension

#### Check for Conflicts
- Disable other extensions temporarily
- Test in an incognito window
- Try on a different website

#### Manual Installation
If loading unpacked doesn't work:
1. Zip all extension files
2. Rename to `.crx` (not recommended for development)
3. Or use Chrome Web Store (when published)

### 11. Debug Mode
To enable detailed logging:
1. Open popup inspector
2. In console, run: `localStorage.setItem('debug', 'true')`
3. Reload extension
4. Check console for detailed logs

### 12. Still Having Issues?
1. Check the browser console for specific error messages
2. Verify all files are in the correct location
3. Make sure no syntax errors in JavaScript files
4. Test with a simple webpage (like google.com)
5. Check if the issue occurs on all websites or specific ones

### 13. Contact Support
If none of the above solutions work:
- Check the GitHub repository for known issues
- Create a new issue with:
  - Browser version
  - Extension version
  - Error messages from console
  - Steps to reproduce the issue
