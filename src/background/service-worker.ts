import { Storage } from '../shared/storage.js';
import { patternToDeclarativeRule } from '../shared/pattern-matcher.js';
import { BLOCKED_PAGE_URL } from '../shared/constants.js';
import type { BlockedSite, TempUnlock } from '../shared/types.js';

const RULE_ID_START = 1000;

async function updateBlockingRules(): Promise<void> {
  const config = await Storage.getConfig();
  const now = Date.now();

  // Filter out expired temporary unlocks
  const activeUnlocks = config.tempUnlocks.filter((u) => u.expiresAt > now);
  const unlockedPatterns = new Set(activeUnlocks.map((u) => u.pattern));

  // Create rules for blocked sites that are not temporarily unlocked
  const rules: chrome.declarativeNetRequest.Rule[] = config.blockedSites
    .filter((site) => !unlockedPatterns.has(site.pattern))
    .map((site, index) => patternToDeclarativeRule(site.pattern, RULE_ID_START + index));

  // Remove old rules
  const oldRules = await chrome.declarativeNetRequest.getDynamicRules();
  if (oldRules.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: oldRules.map((r) => r.id),
    });
  }

  // Add new rules
  if (rules.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      addRules: rules,
    });
  }

  // Update config with cleaned unlocks
  if (config.tempUnlocks.length !== activeUnlocks.length) {
    await Storage.updateConfig({ tempUnlocks: activeUnlocks });
  }
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  await updateBlockingRules();
});

// Listen for config changes
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'local' && 'blocksite_config' in changes) {
    await updateBlockingRules();
  }
});

// Listen for messages from popup/options
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_RULES') {
    updateBlockingRules().then(() => sendResponse({ success: true }));
    return true;
  }
});

// Periodic cleanup of expired unlocks
setInterval(async () => {
  const config = await Storage.getConfig();
  await Storage.cleanupExpiredUnlocks();
}, 60000); // Every minute

export {};
