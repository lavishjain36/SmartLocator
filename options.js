// SmartLocator Options Page JavaScript
class SmartLocatorOptions {
    constructor() {
        this.settings = {};
        this.init();
    }

    async init() {
        await this.loadSettings();
        this.setupEventListeners();
        this.applySettings();
    }

    async loadSettings() {
        try {
            const result = await chrome.storage.sync.get([
                'theme',
                'framework',
                'language',
                'attributePriority',
                'maxRecentLocators',
                'autoSave',
                'showNotifications',
                'generateId',
                'generateName',
                'generateClass',
                'generateCss',
                'generateXpath',
                'generateCustom'
            ]);
            
            this.settings = {
                theme: result.theme || 'light',
                framework: result.framework || 'selenium',
                language: result.language || 'java',
                attributePriority: result.attributePriority || 'data-testid',
                maxRecentLocators: result.maxRecentLocators || 10,
                autoSave: result.autoSave !== false, // Default to true
                showNotifications: result.showNotifications !== false, // Default to true
                generateId: result.generateId !== false, // Default to true
                generateName: result.generateName !== false, // Default to true
                generateClass: result.generateClass !== false, // Default to true
                generateCss: result.generateCss !== false, // Default to true
                generateXpath: result.generateXpath !== false, // Default to true
                generateCustom: result.generateCustom !== false // Default to true
            };
        } catch (error) {
            console.error('Error loading settings:', error);
            this.showStatus('Error loading settings', 'error');
        }
    }

    setupEventListeners() {
        // Theme selection
        document.querySelectorAll('input[name="theme"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.settings.theme = e.target.value;
                if (this.settings.autoSave) {
                    this.saveSettings();
                }
            });
        });

        // Theme option styling
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', () => {
                const radio = option.querySelector('input[type="radio"]');
                radio.checked = true;
                this.settings.theme = radio.value;
                this.updateThemeSelection();
                if (this.settings.autoSave) {
                    this.saveSettings();
                }
            });
        });

        // Select elements
        document.getElementById('framework').addEventListener('change', (e) => {
            this.settings.framework = e.target.value;
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        document.getElementById('language').addEventListener('change', (e) => {
            this.settings.language = e.target.value;
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        document.getElementById('attributePriority').addEventListener('change', (e) => {
            this.settings.attributePriority = e.target.value;
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        document.getElementById('maxRecentLocators').addEventListener('change', (e) => {
            this.settings.maxRecentLocators = parseInt(e.target.value);
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        // Checkbox elements
        document.getElementById('autoSave').addEventListener('change', (e) => {
            this.settings.autoSave = e.target.checked;
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        document.getElementById('showNotifications').addEventListener('change', (e) => {
            this.settings.showNotifications = e.target.checked;
            if (this.settings.autoSave) {
                this.saveSettings();
            }
        });

        // Locator generation checkboxes
        const locatorCheckboxes = [
            'generateId', 'generateName', 'generateClass', 
            'generateCss', 'generateXpath', 'generateCustom'
        ];

        locatorCheckboxes.forEach(id => {
            document.getElementById(id).addEventListener('change', (e) => {
                this.settings[id] = e.target.checked;
                if (this.settings.autoSave) {
                    this.saveSettings();
                }
            });
        });
    }

    applySettings() {
        // Apply theme selection
        this.updateThemeSelection();

        // Apply select values
        document.getElementById('framework').value = this.settings.framework;
        document.getElementById('language').value = this.settings.language;
        document.getElementById('attributePriority').value = this.settings.attributePriority;
        document.getElementById('maxRecentLocators').value = this.settings.maxRecentLocators;

        // Apply checkbox values
        document.getElementById('autoSave').checked = this.settings.autoSave;
        document.getElementById('showNotifications').checked = this.settings.showNotifications;

        // Apply locator generation checkboxes
        document.getElementById('generateId').checked = this.settings.generateId;
        document.getElementById('generateName').checked = this.settings.generateName;
        document.getElementById('generateClass').checked = this.settings.generateClass;
        document.getElementById('generateCss').checked = this.settings.generateCss;
        document.getElementById('generateXpath').checked = this.settings.generateXpath;
        document.getElementById('generateCustom').checked = this.settings.generateCustom;
    }

    updateThemeSelection() {
        // Remove active class from all theme options
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.remove('active');
        });

        // Add active class to selected theme
        const selectedTheme = this.settings.theme;
        const selectedOption = document.querySelector(`[data-theme="${selectedTheme}"]`);
        if (selectedOption) {
            selectedOption.classList.add('active');
        }
    }

    async saveSettings() {
        try {
            await chrome.storage.sync.set(this.settings);
            this.showStatus('Settings saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showStatus('Error saving settings', 'error');
        }
    }

    showStatus(message, type) {
        const statusElement = document.getElementById('status');
        statusElement.textContent = message;
        statusElement.className = `status ${type}`;
        statusElement.style.display = 'block';

        // Hide status after 3 seconds
        setTimeout(() => {
            statusElement.style.display = 'none';
        }, 3000);
    }

    async clearRecentLocators() {
        if (confirm('Are you sure you want to clear all recent locators? This action cannot be undone.')) {
            try {
                await chrome.storage.sync.set({ recentLocators: [] });
                this.showStatus('Recent locators cleared successfully!', 'success');
            } catch (error) {
                console.error('Error clearing recent locators:', error);
                this.showStatus('Error clearing recent locators', 'error');
            }
        }
    }

    async exportSettings() {
        try {
            const allSettings = await chrome.storage.sync.get();
            const settingsBlob = new Blob([JSON.stringify(allSettings, null, 2)], {
                type: 'application/json'
            });
            
            const url = URL.createObjectURL(settingsBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'smartlocator-settings.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showStatus('Settings exported successfully!', 'success');
        } catch (error) {
            console.error('Error exporting settings:', error);
            this.showStatus('Error exporting settings', 'error');
        }
    }

    async resetToDefaults() {
        if (confirm('Are you sure you want to reset all settings to their default values? This action cannot be undone.')) {
            try {
                const defaultSettings = {
                    theme: 'light',
                    framework: 'selenium',
                    language: 'java',
                    attributePriority: 'data-testid',
                    maxRecentLocators: 10,
                    autoSave: true,
                    showNotifications: true,
                    generateId: true,
                    generateName: true,
                    generateClass: true,
                    generateCss: true,
                    generateXpath: true,
                    generateCustom: true,
                    recentLocators: []
                };

                await chrome.storage.sync.set(defaultSettings);
                this.settings = defaultSettings;
                this.applySettings();
                this.showStatus('Settings reset to defaults successfully!', 'success');
            } catch (error) {
                console.error('Error resetting settings:', error);
                this.showStatus('Error resetting settings', 'error');
            }
        }
    }

    closeOptions() {
        window.close();
    }
}

// Global functions for button onclick handlers
function saveSettings() {
    window.smartLocatorOptions.saveSettings();
}

function clearRecentLocators() {
    window.smartLocatorOptions.clearRecentLocators();
}

function exportSettings() {
    window.smartLocatorOptions.exportSettings();
}

function resetToDefaults() {
    window.smartLocatorOptions.resetToDefaults();
}

function closeOptions() {
    window.smartLocatorOptions.closeOptions();
}

// Initialize options page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.smartLocatorOptions = new SmartLocatorOptions();
});
