// SmartLocator Background Service Worker
class SmartLocatorBackground {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
    }

    setupEventListeners() {
        // Extension installation
        chrome.runtime.onInstalled.addListener((details) => {
            if (details.reason === 'install') {
                this.onFirstInstall();
            } else if (details.reason === 'update') {
                this.onUpdate(details.previousVersion);
            }
        });

        // Extension startup
        chrome.runtime.onStartup.addListener(() => {
            this.onStartup();
        });

        // Message handling
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true; // Keep message channel open for async responses
        });

        // Tab updates
        chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
            if (changeInfo.status === 'complete' && tab.url) {
                this.onTabUpdated(tabId, tab);
            }
        });

        // Context menu
        chrome.contextMenus.onClicked.addListener((info, tab) => {
            this.onContextMenuClicked(info, tab);
        });
    }

    setupKeyboardShortcuts() {
        // Handle keyboard shortcuts
        chrome.commands.onCommand.addListener((command) => {
            switch (command) {
                case '_execute_action':
                    this.openSmartLocator();
                    break;
                default:
                    console.log('Unknown command:', command);
            }
        });
    }

    async onFirstInstall() {
        console.log('SmartLocator installed for the first time');
        
        // Set default settings
        const defaultSettings = {
            theme: 'light',
            framework: 'selenium',
            language: 'java',
            attributePriority: 'data-testid',
            recentLocators: []
        };

        try {
            await chrome.storage.sync.set(defaultSettings);
            
            // Open welcome page
            await chrome.tabs.create({
                url: chrome.runtime.getURL('welcome.html')
            });
        } catch (error) {
            console.error('Error setting up default settings:', error);
        }
    }

    async onUpdate(previousVersion) {
        console.log(`SmartLocator updated from ${previousVersion} to ${chrome.runtime.getManifest().version}`);
        
        // Handle version-specific updates
        if (previousVersion && this.compareVersions(previousVersion, '1.0.0') < 0) {
            // Migration logic for older versions
            await this.migrateSettings();
        }
    }

    async onStartup() {
        console.log('SmartLocator started');
        
        // Check if we need to show any notifications
        await this.checkForUpdates();
    }

    async onTabUpdated(tabId, tab) {
        // Inject content script if needed
        if (tab.url && this.isValidUrl(tab.url)) {
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tabId },
                    files: ['content.js']
                });
            } catch (error) {
                // Content script might already be injected
                console.log('Content script injection skipped:', error.message);
            }
        }
    }

    async handleMessage(message, sender, sendResponse) {
        try {
            switch (message.action) {
                case 'getSettings':
                    const settings = await this.getSettings();
                    sendResponse({ success: true, data: settings });
                    break;
                    
                case 'saveSettings':
                    await this.saveSettings(message.settings);
                    sendResponse({ success: true });
                    break;
                    
                case 'exportLocators':
                    await this.exportLocators(message.locators, message.format);
                    sendResponse({ success: true });
                    break;
                    
                case 'getRecentLocators':
                    const recent = await this.getRecentLocators();
                    sendResponse({ success: true, data: recent });
                    break;
                    
                case 'clearRecentLocators':
                    await this.clearRecentLocators();
                    sendResponse({ success: true });
                    break;
                    
                case 'showNotification':
                    this.showNotification(message.title, message.message);
                    sendResponse({ success: true });
                    break;
                    
                default:
                    sendResponse({ success: false, error: 'Unknown action' });
            }
        } catch (error) {
            console.error('Error handling message:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async openSmartLocator() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (tab) {
                // Send message to content script to start inspect mode
                await chrome.tabs.sendMessage(tab.id, {
                    action: 'startInspect',
                    settings: await this.getSettings()
                });
            }
        } catch (error) {
            console.error('Error opening SmartLocator:', error);
        }
    }

    async getSettings() {
        try {
            const result = await chrome.storage.sync.get([
                'theme',
                'framework',
                'language',
                'attributePriority'
            ]);
            
            return {
                theme: result.theme || 'light',
                framework: result.framework || 'selenium',
                language: result.language || 'java',
                attributePriority: result.attributePriority || 'data-testid'
            };
        } catch (error) {
            console.error('Error getting settings:', error);
            return {};
        }
    }

    async saveSettings(settings) {
        try {
            await chrome.storage.sync.set(settings);
        } catch (error) {
            console.error('Error saving settings:', error);
            throw error;
        }
    }

    async getRecentLocators() {
        try {
            const result = await chrome.storage.sync.get(['recentLocators']);
            return result.recentLocators || [];
        } catch (error) {
            console.error('Error getting recent locators:', error);
            return [];
        }
    }

    async clearRecentLocators() {
        try {
            await chrome.storage.sync.set({ recentLocators: [] });
        } catch (error) {
            console.error('Error clearing recent locators:', error);
            throw error;
        }
    }

    async exportLocators(locators, format = 'json') {
        try {
            let content = '';
            let filename = 'smartlocator-export';
            let mimeType = 'application/json';
            
            switch (format) {
                case 'json':
                    content = JSON.stringify(locators, null, 2);
                    filename += '.json';
                    break;
                    
                case 'csv':
                    content = this.convertToCSV(locators);
                    filename += '.csv';
                    mimeType = 'text/csv';
                    break;
                    
                case 'java':
                    content = this.generateJavaTest(locators);
                    filename += '.java';
                    mimeType = 'text/plain';
                    break;
                    
                case 'python':
                    content = this.generatePythonTest(locators);
                    filename += '.py';
                    mimeType = 'text/plain';
                    break;
                    
                case 'javascript':
                    content = this.generateJavaScriptTest(locators);
                    filename += '.js';
                    mimeType = 'text/plain';
                    break;
                    
                default:
                    throw new Error('Unsupported export format');
            }
            
            // Create and download file
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            
            await chrome.downloads.download({
                url: url,
                filename: filename,
                saveAs: true
            });
            
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting locators:', error);
            throw error;
        }
    }

    convertToCSV(locators) {
        const headers = ['Type', 'Selector', 'Code', 'Matches', 'Reliability', 'Is Best'];
        const rows = locators.map(locator => [
            locator.type,
            locator.selector,
            locator.code,
            locator.matches,
            locator.reliability,
            locator.isBest ? 'Yes' : 'No'
        ]);
        
        return [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');
    }

    generateJavaTest(locators) {
        const bestLocator = locators.find(l => l.isBest) || locators[0];
        if (!bestLocator) return '// No locators available';
        
        return `import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.annotations.Test;

public class SmartLocatorTest {
    
    @Test
    public void testElementInteraction() {
        WebDriver driver = new ChromeDriver();
        try {
            driver.get("YOUR_URL_HERE");
            
            // Generated by SmartLocator
            WebElement element = driver.findElement(${bestLocator.code.replace('WebElement element = driver.findElement(', '').replace(');', '')});
            
            // Your test logic here
            element.click();
            
        } finally {
            driver.quit();
        }
    }
}`;
    }

    generatePythonTest(locators) {
        const bestLocator = locators.find(l => l.isBest) || locators[0];
        if (!bestLocator) return '# No locators available';
        
        return `from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import unittest

class SmartLocatorTest(unittest.TestCase):
    
    def setUp(self):
        self.driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
    
    def test_element_interaction(self):
        self.driver.get("YOUR_URL_HERE")
        
        # Generated by SmartLocator
        element = self.driver.find_element(${bestLocator.code.replace('element = driver.find_element(', '').replace(')', '')})
        
        # Your test logic here
        element.click()
    
    def tearDown(self):
        self.driver.quit()

if __name__ == "__main__":
    unittest.main()`;
    }

    generateJavaScriptTest(locators) {
        const bestLocator = locators.find(l => l.isBest) || locators[0];
        if (!bestLocator) return '// No locators available';
        
        return `const { Builder, By } = require('selenium-webdriver');

async function smartLocatorTest() {
    const driver = await new Builder().forBrowser('chrome').build();
    
    try {
        await driver.get('YOUR_URL_HERE');
        
        // Generated by SmartLocator
        const element = await driver.findElement(${bestLocator.code.replace('const element = await driver.findElement(', '').replace(');', '')});
        
        // Your test logic here
        await element.click();
        
    } finally {
        await driver.quit();
    }
}

smartLocatorTest().catch(console.error);`;
    }

    showNotification(title, message) {
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: title || 'SmartLocator',
            message: message
        });
    }

    async migrateSettings() {
        // Migration logic for older versions
        console.log('Migrating settings from older version');
        
        try {
            const oldSettings = await chrome.storage.sync.get();
            
            // Add new settings with defaults
            const newSettings = {
                ...oldSettings,
                attributePriority: oldSettings.attributePriority || 'data-testid'
            };
            
            await chrome.storage.sync.set(newSettings);
        } catch (error) {
            console.error('Error migrating settings:', error);
        }
    }

    async checkForUpdates() {
        // Check for extension updates or new features
        try {
            const manifest = chrome.runtime.getManifest();
            const currentVersion = manifest.version;
            
            // You could check against a remote API for updates
            console.log(`Current version: ${currentVersion}`);
        } catch (error) {
            console.error('Error checking for updates:', error);
        }
    }

    isValidUrl(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch {
            return false;
        }
    }

    compareVersions(v1, v2) {
        const parts1 = v1.split('.').map(Number);
        const parts2 = v2.split('.').map(Number);
        
        for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
            const part1 = parts1[i] || 0;
            const part2 = parts2[i] || 0;
            
            if (part1 < part2) return -1;
            if (part1 > part2) return 1;
        }
        
        return 0;
    }

    onContextMenuClicked(info, tab) {
        // Handle context menu clicks
        switch (info.menuItemId) {
            case 'smartlocator-inspect':
                this.openSmartLocator();
                break;
            case 'smartlocator-settings':
                chrome.runtime.openOptionsPage();
                break;
        }
    }
}

// Initialize background service worker
const smartLocatorBackground = new SmartLocatorBackground();
