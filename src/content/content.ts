import { Storage } from '../shared/storage.js';

// Inject styles
const STYLES = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .blocksite-blocked-container {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    animation: fadeIn 0.3s ease-out;
  }

  .blocksite-blocked-content {
    background: white;
    padding: 40px;
    border-radius: 16px;
    max-width: 480px;
    width: 90%;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }

  .blocksite-icon {
    margin-bottom: 24px;
  }

  .blocksite-icon svg {
    width: 64px;
    height: 64px;
    color: #4a5568;
  }

  .blocksite-title {
    font-size: 28px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #2d3748;
  }

  .blocksite-message {
    color: #718096;
    margin-bottom: 24px;
  }

  .blocksite-site-info {
    background: #f7fafc;
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 24px;
    font-weight: 500;
    color: #4a5568;
  }

  .blocksite-duration-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }

  .blocksite-duration-option {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    padding: 12px;
    border-radius: 12px;
    transition: background 0.2s;
    border: 2px solid #e2e8f0;
  }

  .blocksite-duration-option:hover {
    background: #f7fafc;
  }

  .blocksite-duration-option.selected {
    border-color: #667eea;
    background: #f0f4ff;
  }

  .blocksite-radio {
    width: 18px;
    height: 18px;
    border: 2px solid #cbd5e0;
    border-radius: 50%;
    position: relative;
    background: white;
  }

  .blocksite-duration-option.selected .blocksite-radio {
    border-color: #667eea;
  }

  .blocksite-duration-option.selected .blocksite-radio::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 10px;
    height: 10px;
    background: #667eea;
    border-radius: 50%;
  }

  .blocksite-btn {
    width: 100%;
    padding: 16px;
    font-size: 16px;
    font-weight: 600;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .blocksite-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  /* Hide original page content */
  html, body {
    overflow: hidden !important;
  }

  body > *:not(.blocksite-blocked-container) {
    display: none !important;
  }
`;

// Blocked UI template
const BLOCKED_UI_TEMPLATE = (hostname: string) => `
  <div class="blocksite-blocked-container">
    <div class="blocksite-blocked-content">
      <div class="blocksite-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
      </div>
      <h1 class="blocksite-title">Site Blocked</h1>
      <p class="blocksite-message">This site has been added to your block list</p>
      <div class="blocksite-site-info">📍 ${hostname}</div>
      <div class="blocksite-duration-options">
        <label class="blocksite-duration-option selected" data-duration="1">
          <div class="blocksite-radio"></div>
          <span>1 minute</span>
        </label>
        <label class="blocksite-duration-option" data-duration="5">
          <div class="blocksite-radio"></div>
          <span>5 minutes</span>
        </label>
        <label class="blocksite-duration-option" data-duration="15">
          <div class="blocksite-radio"></div>
          <span>15 minutes</span>
        </label>
        <label class="blocksite-duration-option" data-duration="30">
          <div class="blocksite-radio"></div>
          <span>30 minutes</span>
        </label>
      </div>
      <button class="blocksite-btn" id="blocksite-unlock-btn">Unlock Access</button>
    </div>
  </div>
`;

let blockedContainer: HTMLElement | null = null;
let selectedDuration: number = 5;

async function shouldBlockPage(): Promise<{ shouldBlock: boolean; hostname: string }> {
  try {
    const url = new URL(window.location.href);
    const hostname = url.hostname;

    // Skip for extension pages
    if (hostname.includes('chrome-extension')) {
      return { shouldBlock: false, hostname: '' };
    }

    const config = await Storage.getConfig();
    const now = Date.now();

    // Check if URL matches any blocked pattern
    const blockedSite = config.blockedSites.find((site) => {
      return hostname === site.pattern || hostname.endsWith(`.${site.pattern}`);
    });

    if (!blockedSite) {
      return { shouldBlock: false, hostname: '' };
    }

    // Check if temporarily unlocked
    const isUnlocked = config.tempUnlocks.some(
      (u) => u.pattern === blockedSite.pattern && u.expiresAt > now
    );

    return {
      shouldBlock: !isUnlocked,
      hostname
    };
  } catch {
    return { shouldBlock: false, hostname: '' };
  }
}

function injectStyles(): void {
  const styleEl = document.createElement('style');
  styleEl.id = 'blocksite-blocked-styles';
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);
}

function showBlockedUI(hostname: string): void {
  removeBlockedUI();
  injectStyles();

  const wrapper = document.createElement('div');
  wrapper.innerHTML = BLOCKED_UI_TEMPLATE(hostname);
  document.body.appendChild(wrapper);
  blockedContainer = wrapper.querySelector('.blocksite-blocked-container');

  // Add event listeners
  const options = wrapper.querySelectorAll('.blocksite-duration-option');
  options.forEach((option) => {
    option.addEventListener('click', () => {
      options.forEach((opt) => opt.classList.remove('selected'));
      option.classList.add('selected');
      selectedDuration = parseInt(option.getAttribute('data-duration') || '5');
    });
  });

  const unlockBtn = wrapper.querySelector('#blocksite-unlock-btn') as HTMLButtonElement;
  if (unlockBtn) {
    unlockBtn.addEventListener('click', handleUnlock);
  }
}

function removeBlockedUI(): void {
  const styles = document.getElementById('blocksite-blocked-styles');
  if (styles) styles.remove();

  if (blockedContainer) {
    blockedContainer.remove();
    blockedContainer = null;
  }
}

async function handleUnlock(): Promise<void> {
  try {
    const url = new URL(window.location.href);
    const hostname = url.hostname;

    // Add temporary unlock
    await Storage.addTempUnlock(hostname, selectedDuration);

    // Notify background to update rules
    chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });

    // Reload page
    window.location.reload();
  } catch (error) {
    console.error('Failed to unlock:', error);
    alert('Failed to unlock. Please try again.');
  }
}

async function init(): Promise<void> {
  const { shouldBlock, hostname } = await shouldBlockPage();

  if (shouldBlock) {
    if (document.body) {
      showBlockedUI(hostname);
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        showBlockedUI(hostname);
      });
    }
  }
}

// Listen for messages from extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CONFIG_CHANGED') {
    shouldBlockPage().then(({ shouldBlock, hostname }) => {
      if (shouldBlock) {
        showBlockedUI(hostname);
      } else {
        removeBlockedUI();
      }
    });
  }
});

init();

export {};
