import { Storage } from '../shared/storage.js';
import { verifyPassword } from '../shared/crypto.js';
import type { TempUnlockDuration } from '../shared/types.js';

const elements = {
  siteInfo: document.getElementById('site-info') as HTMLDivElement,
  unlockSection: document.getElementById('unlock-section') as HTMLDivElement,
  unlockBtn: document.getElementById('unlock-btn') as HTMLButtonElement,
  focusModeMessage: document.getElementById('focus-mode-message') as HTMLDivElement,
};

let blockedPattern: string = '';

async function getBlockedPattern(): Promise<string> {
  // Get the URL that was redirected to this page
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];

  if (tab?.pendingUrl) {
    return extractPatternFromUrl(tab.pendingUrl);
  }

  if (tab?.url) {
    return extractPatternFromUrl(tab.url);
  }

  return 'unknown';
}

function extractPatternFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return 'unknown';
  }
}

async function init(): Promise<void> {
  const config = await Storage.getConfig();
  blockedPattern = await getBlockedPattern();

  // Display site info
  elements.siteInfo.textContent = `📍 ${blockedPattern}`;

  // Show appropriate UI based on focus mode
  if (config.focusMode) {
    elements.unlockSection.style.display = 'none';
    elements.focusModeMessage.style.display = 'block';
  } else {
    // Check if already unlocked
    const now = Date.now();
    const isUnlocked = config.tempUnlocks.some(
      (u) => u.pattern === blockedPattern && u.expiresAt > now
    );

    if (isUnlocked) {
      elements.unlockSection.style.display = 'none';
      elements.focusModeMessage.style.display = 'block';
      elements.focusModeMessage.querySelector('p')!.textContent =
        'This site is temporarily unlocked. The unlock will expire soon.';
    } else {
      // Setup unlock button
      elements.unlockBtn.addEventListener('click',', handleUnlock);
    }
  }
}

async function handleUnlock(): Promise<void> {
  const selected = document.querySelector('input[name="duration"]:checked') as HTMLInputElement;
  if (!selected) return;

  const duration = parseInt(selected.value) as TempUnlockDuration;

  try {
    // Check if password is set
    const config = await Storage.getConfig();

    if (config.passwordHash) {
      const password = prompt('Enter your unlock password:');
      if (!password) return;

      const valid = await verifyPassword(password, config.passwordHash);
      if (!valid) {
        alert('Incorrect password');
        return;
      }
    }

    // Add temporary unlock
    await Storage.addTempUnlock(blockedPattern, duration);

    // Notify background to update rules
    chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });

    // Redirect to original URL
    window.location.href = `https://${blockedPattern}`;
  } catch (error) {
    console.error('Failed to unlock:', error);
    alert('Failed to unlock. Please try again.');
  }
}

init();
