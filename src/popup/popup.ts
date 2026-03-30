import { Storage } from '../shared/storage.js';
import { urlMatchesPattern } from '../shared/pattern-matcher.js';
import type { SiteStatus } from '../shared/types.js';

const elements = {
  settingsBtn: document.getElementById('settings-btn') as HTMLButtonElement,
  statusSection: document.getElementById('status-section') as HTMLDivElement,
  focusModeToggle: document.getElementById('focus-mode-toggle') as HTMLInputElement,
};

async function getCurrentTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function getSiteStatus(tab: chrome.tabs.Tab): Promise<SiteStatus> {
  if (!tab.url) {
    return { hostname: 'N/A', isBlocked: false, isUnlocked: false };
  }

  try {
    const url = new URL(tab.url);
    const hostname = url.hostname;

    const config = await Storage.getConfig();
    const now = Date.now();

    const blockedSite = config.blockedSites.find((site) =>
      urlMatchesPattern(tab.url!, site.pattern)
    );

    const isBlocked = !!blockedSite;
    const isUnlocked = config.tempUnlocks.some(
      (u) => u.pattern === blockedSite?.pattern && u.expiresAt > now
    );

    return { hostname, isBlocked, isUnlocked };
  } catch {
    return { hostname: 'N/A', isBlocked: false, isUnlocked: false };
  }
}

function renderStatus(status: SiteStatus): void {
  const { hostname, isBlocked, isUnlocked } = status;

  if (hostname === 'N/A') {
    elements.statusSection.innerHTML = `
      <div class="error">Unable to access this page</div>
    `;
    return;
  }

  const effectiveBlocked = isBlocked && !isUnlocked;

  elements.statusSection.innerHTML = `
    <div class="site-info">
      <div class="site-domain">${hostname}</div>
      <span class="status-badge ${effectiveBlocked ? 'blocked' : 'unblocked'}">
        ${effectiveBlocked ? '🚫 Blocked' : '✓ Accessible'}
      </span>
    </div>

    ${effectiveBlocked ? `
      <div class="site-status">
        This site is currently blocked. You can temporarily unlock it from the blocked page.
      </div>
    ` : `
      <button id="block-btn" class="btn btn-primary">
        + Block This Site
      </button>
    `}
  `;

  if (!effectiveBlocked) {
    const blockBtn = document.getElementById('block-btn') as HTMLButtonElement;
;
    blockBtn?.addEventListener('click', () => handleBlockSite(hostname));
  }
}

async function handleBlockSite(hostname: string): Promise<void> {
  try {
    await Storage.addBlockedSite(hostname, 'Default');

    // Notify background to update rules
    chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });

    // Reload status
    const tab = await getCurrentTab();
    if (tab) {
      const status = await getSiteStatus(tab);
      renderStatus(status);
    }
  } catch (error) {
    console.error('Failed to block site:', error);
    elements.statusSection.innerHTML = `
      <div class="error">Failed to block site. Please try again.</div>
    `;
  }
}

async function handleFocusModeChange(enabled: boolean): Promise<void> {
  try {
    await Storage.updateConfig({ focusMode: enabled });
  } catch (error) {
    console.error('Failed to update focus mode:', error);
  }
}

async function openOptions(): Promise<void> {
  await chrome.runtime.openOptionsPage();
}

async function init(): Promise<void> {
  // Load focus mode state
  const config = await Storage.getConfig();
  elements.focusModeToggle.checked = config.focusMode;

;
  // Focus mode toggle listener
  elements.focusModeToggle.addEventListener('change', (e) => {
    handleFocusModeChange((e.target as HTMLInputElement).checked);
  });

  // Settings button listener
  elements.settingsBtn.addEventListener('click', openOptions);

  // Get current tab status
  elements.statusSection.innerHTML = '<div class="loading">Loading...</div>';
  const tab = await getCurrentTab();

  if (tab) {
    const status = await getSiteStatus(tab);
    renderStatus(status);
  } else {
    elements.statusSection.innerHTML = `
      <div class="error">No active tab found</div>
    `;
  }
}

init();
