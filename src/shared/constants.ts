export const CONFIG_VERSION = '1.0.0';
export const STORAGE_KEY = 'blocksite_config';

export const TEMP_UNLOCK_DURATIONS: { value: number; label: string }[] = [
  { value: 1, label: '1 minute' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
];

export const DEFAULT_GROUPS = ['Work', 'Entertainment', 'Social Media'];

export const BLOCKED_PAGE_URL = chrome.runtime.getURL('src/blocked/blocked.html');
