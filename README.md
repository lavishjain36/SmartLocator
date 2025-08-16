# SmartLocator 🎯

**The Next-Gen Chrome Extension for Selenium/Test Automation**

SmartLocator is a powerful Chrome extension that revolutionizes how you generate and manage locators for web automation testing. It goes beyond traditional tools like SelectorsHub by providing AI-powered suggestions, multi-framework support, and intelligent ranking of locators.

## ✨ Features

### 🎯 Smart Element Inspection
- **Hover & Click**: Simply hover over any element and click to generate all possible locators
- **Real-time Highlighting**: Visual feedback with element highlighting during inspection
- **Crosshair Cursor**: Professional inspection mode with custom cursor

### 🔍 Comprehensive Locator Generation
- **ID Locators**: `By.id()` with uniqueness validation
- **Name Locators**: `By.name()` for form elements
- **Class Locators**: `By.className()` with multiple class support
- **Tag Locators**: `By.tagName()` for element types
- **Link Text**: `By.linkText()` and `By.partialLinkText()` for links
- **CSS Selectors**: `By.cssSelector()` with optimized paths
- **XPath**: Absolute, relative, and text-based XPath expressions
- **Custom Attributes**: Support for `data-testid`, `aria-label`, etc.

### 🤖 AI-Powered Intelligence
- **Smart Ranking**: Automatically identifies the best locator with ⭐ rating
- **Uniqueness Scoring**: Shows "Matches 1 of 1" or "3 matches found"
- **Reliability Analysis**: Ranks locators by stability and maintainability
- **Self-Healing Suggestions**: Recommends fallback locators if primary breaks

### 🛠️ Multi-Framework Support
- **Selenium**: Java, Python, JavaScript, C#
- **Playwright**: JavaScript, Python
- **Cypress**: JavaScript
- **Puppeteer**: JavaScript
- **WebDriverIO**: JavaScript

### 📋 Export & Copy Features
- **One-Click Copy**: Copy any locator to clipboard
- **Multi-Format Export**: JSON, CSV, or ready-to-use test scripts
- **Language-Specific**: Generates code in your preferred language
- **Test Templates**: Complete test class/function templates

### 🎨 Modern UI/UX
- **Dark/Light Mode**: Automatic theme switching
- **Responsive Design**: Works on all screen sizes
- **Keyboard Shortcuts**: `Ctrl+Shift+L` for quick access
- **Recent History**: Stores and displays recent locators
- **Draggable Panels**: Flexible inspection interface

## 🚀 Installation

### Method 1: Load Unpacked Extension (Development)

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/smartlocator.git
   cd smartlocator
   ```

2. **Open Chrome Extensions**:
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)

3. **Load the extension**:
   - Click "Load unpacked"
   - Select the `smartlocator` folder

4. **Create Icons** (Required):
   - Add icon files to the `icons/` directory:
     - `icon16.png` (16x16)
     - `icon32.png` (32x32)
     - `icon48.png` (48x48)
     - `icon128.png` (128x128)

### Method 2: Chrome Web Store (Coming Soon)

The extension will be available on the Chrome Web Store for easy installation.

## 📖 Usage

### Quick Start

1. **Navigate to any webpage** where you want to generate locators
2. **Click the SmartLocator icon** in your browser toolbar
3. **Click "Start Inspect Mode"** to begin element selection
4. **Hover over elements** to highlight them
5. **Click on an element** to generate all possible locators
6. **Copy the best locator** or export all generated locators

### Keyboard Shortcuts

- **`Ctrl+Shift+L`** (Windows/Linux) or **`Cmd+Shift+L`** (Mac): Start inspect mode
- **`Escape`**: Exit inspect mode

### Settings Configuration

1. **Framework Selection**: Choose your preferred automation framework
2. **Language Selection**: Select your programming language
3. **Attribute Priority**: Set preferred attributes (data-testid, id, etc.)
4. **Theme**: Switch between light and dark modes

## 🏗️ Project Structure

```
smartlocator/
├── manifest.json          # Extension manifest (Manifest V3)
├── popup.html             # Main popup interface
├── popup.css              # Popup styling with dark/light themes
├── popup.js               # Popup functionality and settings
├── content.js             # Content script for page interaction
├── content.css            # Injected styles for inspection
├── background.js          # Service worker for background tasks
├── welcome.html           # First-time user welcome page
├── icons/                 # Extension icons (16, 32, 48, 128px)
│   └── README.md          # Icon creation guidelines
└── README.md              # This file
```

## 🔧 Development

### Prerequisites

- Google Chrome browser
- Basic knowledge of HTML, CSS, JavaScript
- Understanding of Chrome Extension APIs

### Local Development

1. **Clone and setup**:
   ```bash
   git clone https://github.com/your-username/smartlocator.git
   cd smartlocator
   ```

2. **Load in Chrome**:
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked" and select the project folder

3. **Make changes**:
   - Edit files as needed
   - Click the refresh icon on the extension card to reload

4. **Test changes**:
   - Navigate to any webpage
   - Use the extension to test functionality

### Building for Production

1. **Create icons** in the `icons/` directory
2. **Update version** in `manifest.json`
3. **Test thoroughly** on various websites
4. **Package for Chrome Web Store** (when ready)

## 🎯 Advanced Features

### Custom Attribute Support

SmartLocator automatically detects and prioritizes:
- `data-testid`
- `data-test`
- `aria-label`
- `data-cy` (Cypress)
- `data-qa`

### Locator Validation

Each generated locator is validated for:
- **Uniqueness**: Ensures only one element matches
- **Reliability**: Scores based on stability factors
- **Performance**: Optimized for fast execution

### Export Formats

- **JSON**: Raw locator data for programmatic use
- **CSV**: Spreadsheet-friendly format
- **Java**: Complete Selenium test class
- **Python**: Selenium test with setup
- **JavaScript**: Framework-specific test code

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** and test thoroughly
4. **Commit your changes**: `git commit -m 'Add amazing feature'`
5. **Push to the branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and patterns
- Add comments for complex logic
- Test on multiple websites
- Update documentation for new features
- Ensure accessibility compliance

## 🐛 Known Issues & Limitations

- **Dynamic Content**: May not work perfectly with heavily dynamic SPAs
- **Shadow DOM**: Limited support for shadow DOM elements
- **Iframes**: Only works within the main document (not cross-origin iframes)
- **Browser Compatibility**: Chrome/Chromium only (Manifest V3)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by tools like SelectorsHub and ChroPath
- Built with modern web technologies
- Community feedback and suggestions

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/smartlocator/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/smartlocator/discussions)
- **Documentation**: [Wiki](https://github.com/your-username/smartlocator/wiki)

## 🔄 Version History

### v1.0.0 (Current)
- Initial release
- Core locator generation functionality
- Multi-framework support
- Modern UI with dark/light themes
- Export capabilities
- Keyboard shortcuts

### Planned Features
- **v1.1.0**: Enhanced AI suggestions
- **v1.2.0**: Shadow DOM support
- **v1.3.0**: Cross-browser compatibility
- **v2.0.0**: Advanced automation features

---

**Made with ❤️ for the test automation community**

*SmartLocator - Making web automation easier, one locator at a time.*
