import { Storage } from '../shared/storage.js';

// Notify all tabs when config changes
async function notifyTabsOfConfigChange(): Promise<void> {
  const tabs = await chrome.tabs.query({});
  tabs.forEach((tab) => {
    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'CONFIG_CHANGED' }).catch(() => {
        // Ignore errors for tabs that don't have content script
      });
    }
  });
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('BlockSite extension installed');
});

// Listen for config changes
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'local' && 'blocksite_config' in changes) {
    await notifyTabsOfConfigChange();
  }
});

// Listen for messages from popup/options/content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_RULES') {
    // Just notify all tabs, content script handles the blocking logic
    notifyTabsOfConfigChange().then(() => sendResponse({ success: true }));
    return true;
  }
});

// Periodic cleanup of expired unlocks
setInterval(async () => {
  await Storage.cleanupExpiredUnlocks();
  await notifyTabsOfConfigChange();
}, 60000); // Every minute