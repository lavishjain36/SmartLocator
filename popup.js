// SmartLocator Popup JavaScript - Fixed and Working Version
class SmartLocatorPopup {
    constructor() {
        this.currentTheme = 'light';
        this.settings = {};
        this.init();
    }

    async init() {
        try {
            console.log('SmartLocator popup initializing...');
            await this.loadSettings();
            this.setupEventListeners();
            this.applyTheme();
            this.updateStatus('Ready to inspect elements');
            console.log('SmartLocator popup initialized successfully');
        } catch (error) {
            console.error('Error initializing popup:', error);
            this.updateStatus('Error initializing extension');
        }
    }

    async loadSettings() {
        try {
            const result = await chrome.storage.sync.get([
                'theme',
                'framework',
                'language',
                'attributePriority'
            ]);
            
            this.settings = {
                theme: result.theme || 'light',
                framework: result.framework || 'selenium',
                language: result.language || 'java',
                attributePriority: result.attributePriority || 'data-testid'
            };

            // Apply settings to UI
            this.currentTheme = this.settings.theme;
            const frameworkSelect = document.getElementById('frameworkSelect');
            const languageSelect = document.getElementById('languageSelect');
            const attributePriority = document.getElementById('attributePriority');
            
            if (frameworkSelect) frameworkSelect.value = this.settings.framework;
            if (languageSelect) languageSelect.value = this.settings.language;
            if (attributePriority) attributePriority.value = this.settings.attributePriority;
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async saveSettings() {
        try {
            await chrome.storage.sync.set(this.settings);
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    setupEventListeners() {
        try {
            // Theme toggle
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                themeToggle.addEventListener('click', () => {
                    this.toggleTheme();
                });
            }

            // Start inspect mode
            const startInspect = document.getElementById('startInspect');
            if (startInspect) {
                startInspect.addEventListener('click', () => {
                    this.startInspectMode();
                });
            }

            // Quick actions
            const captureElement = document.getElementById('captureElement');
            if (captureElement) {
                captureElement.addEventListener('click', () => {
                    this.captureElement();
                });
            }

            const exportAll = document.getElementById('exportAll');
            if (exportAll) {
                exportAll.addEventListener('click', () => {
                    this.exportAllLocators();
                });
            }

            // Settings changes
            const frameworkSelect = document.getElementById('frameworkSelect');
            if (frameworkSelect) {
                frameworkSelect.addEventListener('change', (e) => {
                    this.settings.framework = e.target.value;
                    this.saveSettings();
                    this.updateStatus(`Framework changed to ${e.target.value}`);
                });
            }

            const languageSelect = document.getElementById('languageSelect');
            if (languageSelect) {
                languageSelect.addEventListener('change', (e) => {
                    this.settings.language = e.target.value;
                    this.saveSettings();
                    this.updateStatus(`Language changed to ${e.target.value}`);
                });
            }

            const attributePriority = document.getElementById('attributePriority');
            if (attributePriority) {
                attributePriority.addEventListener('change', (e) => {
                    this.settings.attributePriority = e.target.value;
                    this.saveSettings();
                    this.updateStatus(`Priority changed to ${e.target.value}`);
                });
            }
        } catch (error) {
            console.error('Error setting up event listeners:', error);
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.settings.theme = this.currentTheme;
        this.applyTheme();
        this.saveSettings();
        this.updateStatus(`Theme changed to ${this.currentTheme}`);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }

    async startInspectMode() {
        try {
            this.updateStatus('Starting inspect mode...');
            
            // Get the active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                this.updateStatus('No active tab found');
                return;
            }

            // Check if we're on a valid page
            if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
                this.updateStatus('Cannot inspect Chrome pages. Try a regular website.');
                return;
            }

            // Inject content script if not already injected
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['content.js']
                });
            } catch (e) {
                console.log('Content script already injected or injection failed:', e);
            }

            // Send message to content script
            await chrome.tabs.sendMessage(tab.id, {
                action: 'startInspectMode',
                settings: this.settings
            });

            this.updateStatus('Inspect mode activated! Click any element on the page.');
            
            // Close popup after a short delay
            setTimeout(() => {
                window.close();
            }, 2000);
        } catch (error) {
            console.error('Error starting inspect mode:', error);
            this.updateStatus('Error: ' + error.message);
        }
    }

    async captureElement() {
        try {
            this.updateStatus('Capturing element...');
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                this.updateStatus('No active tab found');
                return;
            }

            if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
                this.updateStatus('Cannot capture elements on Chrome pages.');
                return;
            }

            await chrome.tabs.sendMessage(tab.id, {
                action: 'captureElement',
                settings: this.settings
            });

            this.updateStatus('Element capture mode activated!');
            
            setTimeout(() => {
                window.close();
            }, 2000);
        } catch (error) {
            console.error('Error capturing element:', error);
            this.updateStatus('Error: ' + error.message);
        }
    }

    async exportAllLocators() {
        try {
            this.updateStatus('Exporting locators...');
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                this.updateStatus('No active tab found');
                return;
            }

            if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
                this.updateStatus('Cannot export from Chrome pages.');
                return;
            }

            await chrome.tabs.sendMessage(tab.id, {
                action: 'exportAllLocators',
                settings: this.settings
            });

            this.updateStatus('Export functionality coming soon!');
        } catch (error) {
            console.error('Error exporting locators:', error);
            this.updateStatus('Error: ' + error.message);
        }
    }

    updateStatus(message) {
        const statusElement = document.getElementById('status');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, creating SmartLocator popup...');
    new SmartLocatorPopup();
});

// Fallback initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM loaded, creating SmartLocator popup...');
        new SmartLocatorPopup();
    });
} else {
    console.log('DOM already loaded, creating SmartLocator popup...');
    new SmartLocatorPopup();
}
