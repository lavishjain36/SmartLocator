// SmartLocator Content Script - Simple Working Version
console.log('SmartLocator content script loaded');

let isInspectMode = false;
let highlightedElement = null;
let inspectPanel = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script received message:', message);
    
    if (message.action === 'startInspectMode') {
        startInspectMode(message.settings);
    } else if (message.action === 'captureElement') {
        startInspectMode(message.settings);
    } else if (message.action === 'exportAllLocators') {
        showNotification('Export functionality coming soon!');
    }
});

function startInspectMode(settings) {
    console.log('Starting inspect mode with settings:', settings);
    isInspectMode = true;
    
    // Add event listeners
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('click', handleClick);
    document.body.style.cursor = 'crosshair';
    
    showNotification('Inspect mode activated! Click any element.');
}

function handleMouseOver(event) {
    if (!isInspectMode) return;
    
    const element = event.target;
    if (element === document.body || element === document.documentElement) return;
    
    // Remove previous highlight
    if (highlightedElement) {
        highlightedElement.style.outline = '';
        highlightedElement.style.backgroundColor = '';
    }
    
    // Add highlight
    element.style.outline = '3px solid #007bff';
    element.style.outlineOffset = '2px';
    element.style.backgroundColor = 'rgba(0, 123, 255, 0.1)';
    highlightedElement = element;
}

function handleMouseOut(event) {
    if (!isInspectMode) return;
    
    if (highlightedElement) {
        highlightedElement.style.outline = '';
        highlightedElement.style.backgroundColor = '';
        highlightedElement = null;
    }
}

function handleClick(event) {
    if (!isInspectMode) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const element = event.target;
    if (element === document.body || element === document.documentElement) return;
    
    // Stop inspect mode
    stopInspectMode();
    
    // Generate and display locators
    const locators = generateLocators(element);
    displayLocators(locators, element);
}

function stopInspectMode() {
    isInspectMode = false;
    
    // Remove event listeners
    document.removeEventListener('mouseover', handleMouseOver);
    document.removeEventListener('mouseout', handleMouseOut);
    document.removeEventListener('click', handleClick);
    document.body.style.cursor = '';
    
    // Remove highlight
    if (highlightedElement) {
        highlightedElement.style.outline = '';
        highlightedElement.style.backgroundColor = '';
        highlightedElement = null;
    }
}

function generateLocators(element) {
    const locators = [];
    
    // ID Locator
    if (element.id) {
        locators.push({
            type: 'ID',
            value: `#${element.id}`,
            code: `driver.findElement(By.id("${element.id}"))`,
            score: '1/1',
            isBest: true
        });
    }
    
    // Name Locator
    if (element.name) {
        locators.push({
            type: 'Name',
            value: `[name="${element.name}"]`,
            code: `driver.findElement(By.name("${element.name}"))`,
            score: getUniquenessScore(`[name="${element.name}"]`),
            isBest: false
        });
    }
    
    // Class Locator
    if (element.className) {
        const classes = element.className.split(' ').filter(c => c.trim());
        classes.forEach(cls => {
            if (cls) {
                locators.push({
                    type: 'Class',
                    value: `.${cls}`,
                    code: `driver.findElement(By.className("${cls}"))`,
                    score: getUniquenessScore(`.${cls}`),
                    isBest: false
                });
            }
        });
    }
    
    // Tag Locator
    locators.push({
        type: 'Tag',
        value: element.tagName.toLowerCase(),
        code: `driver.findElement(By.tagName("${element.tagName.toLowerCase()}"))`,
        score: getUniquenessScore(element.tagName.toLowerCase()),
        isBest: false
    });
    
    // Link Text (for anchor tags)
    if (element.tagName === 'A' && element.textContent.trim()) {
        const linkText = element.textContent.trim();
        if (linkText.length < 50) {
            locators.push({
                type: 'Link Text',
                value: linkText,
                code: `driver.findElement(By.linkText("${linkText}"))`,
                score: getUniquenessScore(`a:contains("${linkText}")`),
                isBest: false
            });
        }
    }
    
    // CSS Selector
    const cssSelector = generateCssSelector(element);
    locators.push({
        type: 'CSS',
        value: cssSelector,
        code: `driver.findElement(By.cssSelector("${cssSelector}"))`,
        score: getUniquenessScore(cssSelector),
        isBest: false
    });
    
    // XPath
    const xpath = generateXPath(element);
    locators.push({
        type: 'XPath',
        value: xpath,
        code: `driver.findElement(By.xpath("${xpath}"))`,
        score: getUniquenessScore(xpath),
        isBest: false
    });
    
    // Custom Attributes
    const customAttrs = getCustomAttributes(element);
    customAttrs.forEach(attr => {
        locators.push({
            type: 'Custom',
            value: attr.selector,
            code: `driver.findElement(By.cssSelector("${attr.selector}"))`,
            score: getUniquenessScore(attr.selector),
            isBest: false
        });
    });
    
    return locators;
}

function generateCssSelector(element) {
    if (element.id) {
        return `#${element.id}`;
    }
    
    let selector = element.tagName.toLowerCase();
    
    if (element.className) {
        const classes = element.className.split(' ').filter(c => c.trim());
        classes.forEach(cls => {
            if (cls) selector += `.${cls}`;
        });
    }
    
    return selector;
}

function generateXPath(element) {
    if (element.id) {
        return `//*[@id="${element.id}"]`;
    }
    
    let xpath = '';
    let current = element;
    
    while (current && current.nodeType === Node.ELEMENT_NODE) {
        let nodeName = current.tagName.toLowerCase();
        let index = 1;
        
        let sibling = current.previousElementSibling;
        while (sibling) {
            if (sibling.tagName === current.tagName) {
                index++;
            }
            sibling = sibling.previousElementSibling;
        }
        
        if (index > 1) {
            nodeName += `[${index}]`;
        }
        
        xpath = '/' + nodeName + xpath;
        current = current.parentElement;
    }
    
    return xpath;
}

function getCustomAttributes(element) {
    const attrs = [];
    const customAttrs = ['data-testid', 'data-test', 'data-qa', 'data-cy', 'aria-label'];
    
    customAttrs.forEach(attr => {
        if (element.hasAttribute(attr)) {
            const value = element.getAttribute(attr);
            attrs.push({
                name: attr,
                value: value,
                selector: `[${attr}="${value}"]`
            });
        }
    });
    
    return attrs;
}

function getUniquenessScore(selector) {
    try {
        const elements = document.querySelectorAll(selector);
        const count = elements.length;
        return `${count}/${count}`;
    } catch (e) {
        return '0/0';
    }
}

function displayLocators(locators, element) {
    createInspectPanel();
    
    const elementInfo = getElementInfo(element);
    const elementInfoEl = inspectPanel.querySelector('.element-info');
    elementInfoEl.textContent = elementInfo;
    
    const locatorsContainer = inspectPanel.querySelector('.locators');
    locatorsContainer.innerHTML = '';
    
    locators.forEach(locator => {
        const locatorItem = createLocatorItem(locator);
        locatorsContainer.appendChild(locatorItem);
    });
    
    inspectPanel.style.display = 'block';
}

function getElementInfo(element) {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? ` id="${element.id}"` : '';
    const classes = element.className ? ` class="${element.className}"` : '';
    const text = element.textContent ? element.textContent.substring(0, 50) : '';
    
    return `<${tag}${id}${classes}>${text}${text.length >= 50 ? '...' : ''}</${tag}>`;
}

function createLocatorItem(locator) {
    const item = document.createElement('div');
    item.className = `locator-item ${locator.isBest ? 'best' : ''}`;
    
    item.innerHTML = `
        <div class="locator-header">
            <span class="locator-type">${locator.type}</span>
            <span class="locator-score">${locator.score}</span>
        </div>
        <div class="locator-code">${locator.code}</div>
    `;
    
    item.addEventListener('click', () => {
        copyToClipboard(locator.code);
    });
    
    return item;
}

function createInspectPanel() {
    if (inspectPanel) {
        inspectPanel.remove();
    }
    
    inspectPanel = document.createElement('div');
    inspectPanel.className = 'smartlocator-panel';
    inspectPanel.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 450px;
        max-height: 80vh;
        background: white;
        border: 1px solid #ddd;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        z-index: 10001;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        overflow: hidden;
        display: none;
    `;
    
    inspectPanel.innerHTML = `
        <div class="panel-header" style="background: #007bff; color: white; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
            <div style="font-weight: 600; font-size: 14px;">SmartLocator - Element Analysis</div>
            <button class="close-btn" style="background: none; border: none; color: white; cursor: pointer; font-size: 18px; padding: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;" onclick="this.closest('.smartlocator-panel').remove()">×</button>
        </div>
        <div class="panel-content" style="padding: 16px; max-height: calc(80vh - 60px); overflow-y: auto;">
            <div class="element-info" style="margin-bottom: 16px; padding: 12px; background: #f8f9fa; border-radius: 6px; font-size: 12px; font-family: monospace;"></div>
            <div class="locators"></div>
            <div class="actions" style="display: flex; gap: 8px; margin-top: 16px;">
                <button class="btn-primary" style="padding: 8px 16px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; background: #007bff; color: white;" onclick="this.closest('.smartlocator-panel').querySelector('.locator-item.best').click()">Copy Best</button>
                <button class="btn-secondary" style="padding: 8px 16px; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; background: #6c757d; color: white;" onclick="this.closest('.smartlocator-panel').remove()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(inspectPanel);
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showNotification('Locator copied to clipboard!');
    } catch (error) {
        console.error('Failed to copy:', error);
        showNotification('Failed to copy to clipboard');
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
        font-size: 14px;
        z-index: 10002;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add CSS for locator items
const style = document.createElement('style');
style.textContent = `
    .locator-item {
        margin-bottom: 12px;
        padding: 12px;
        border: 1px solid #e9ecef;
        border-radius: 6px;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .locator-item:hover {
        border-color: #007bff;
        box-shadow: 0 2px 8px rgba(0,123,255,0.1);
    }
    
    .locator-item.best {
        border-color: #28a745;
        background: rgba(40,167,69,0.05);
    }
    
    .locator-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }
    
    .locator-type {
        font-size: 11px;
        font-weight: 600;
        color: #007bff;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .locator-score {
        font-size: 11px;
        color: #6c757d;
        background: #e9ecef;
        padding: 2px 6px;
        border-radius: 3px;
    }
    
    .locator-code {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 12px;
        color: #333;
        background: #f8f9fa;
        padding: 8px;
        border-radius: 4px;
        word-break: break-all;
        border: 1px solid #e9ecef;
    }
`;
document.head.appendChild(style);

console.log('SmartLocator content script ready');
