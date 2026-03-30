# BlockSite Chrome Extension Design

**Date**: 2026-03-30
**Type**: New Feature - Chrome Extension

## Overview

A minimal, high-performance Chrome extension for blocking websites to maintain focus. Built with TypeScript, Vite, and native CSS, following Linear's design aesthetic.

## System Architecture

### Tech Stack
- **Language**: TypeScript
- **Build Tool**: Vite + CRXJS (Chrome Extension Plugin)
- **Styling**: Native CSS (CSS Variables for theme management)
- **Icons**: Inline SVG (minimal, hand-drawn)
- **No Frameworks**: Pure vanilla TypeScript

### File Structure
```
BlockSite Extension
├── background/
│   └── service-worker.ts    # Service Worker (rules, interception logic)
├── popup/
│   ├── popup.ts             # Popup main logic
│   ├── popup.html
│   └── popup.css
├── options/
│   ├── options.ts           # Options page logic
│   ├── options.html
│   └── options.css
├── blocked/
│   ├── blocked.ts           # Blocked page logic
│   ├── blocked.html
│   └── blocked.css
├── shared/
│   ├── types.ts             # Shared type definitions
│   ├── storage.ts           # Storage utilities
│   ├── crypto.ts            # Encryption utilities
│   ├── pattern-matcher.ts   # URL pattern matching
│   └── constants.ts          # Constants and config
└── assets/
    └── icons/                # SVG icons
```

### Chrome Manifest V3
```json
{
  "manifest_version": 3,
  "name": "BlockSite",
  "version": "1.0.0",
  "description": "Minimal website blocker for maintaining focus",
  "permissions": [
    "storage",
    "declarativeNetRequest",
    "tabs"
  ],
  "background": {
    "service_worker": "background/service-worker.ts"
  },
  "action": {
    "default_popup": "popup/popup.html"
  },
  "options_page": "options/options.html"
}
```

## Data Structures

### Main Configuration
```typescript
interface BlockSiteConfig {
  passwordHash: string;           // Encrypted password
  blockedSites: BlockedSite[];    // List of blocked sites
  focusMode: boolean;             // Focus mode enabled
  tempUnlocks: TempUnlock[];      // Temporary unlock records
  version: string;                 // Config version
}

interface BlockedSite {
  id: string;                      // Unique ID
  pattern: string;                // Pattern (e.g., *.twitter.com)
  group: string;                   // Group name
  addedAt: number;                // Timestamp added
}

interface TempUnlock {
  pattern: string;                // Unlocked pattern
  unlockedAt: number;             // Timestamp unlocked
  duration: number;               // Duration in milliseconds
  expiresAt: number;               // Expiration timestamp
}
```

## Core Features

### 1. Website Management
- Add/remove blocked websites
- Support wildcard matching: `*.example.com`
- Support path rules: `example.com/ads/*`
- Group management: Work, Entertainment, Social Media, etc.
- Unlimited sites supported

### 2. URL Pattern Matching
- Wildcard parser: Convert `*.twitter.com` to regex
- Path matcher: Support `*` wildcard and exact paths
- Rule caching: Cache compiled rules for performance

### 3. Temporary Unlock
- Duration options: 1min, 5min, 15min, 30min
- Record unlock start time
- Auto-cleanup expired unlocks

### 4. Password Protection
- First-time setup: Prompt user to set password
- Encrypted storage using Web Crypto API
- Password verification
- Password change functionality

### 5. Focus Mode
- One-click enable/disable
- Persistent state
- In focus mode:
  - Complete bypass prevention
  - Show focus mode专属 blocked page
  - Cannot unlock with password

### 6. Import/Export
- Export config to JSON file
- Import JSON config file
- Data format validation before import
- Support full overwrite or merge import

## UI Design

### Design Principles
- Minimalism inspired by Linear
- Black/white/gray color scheme
- Thin borders (1px)
- 8px border radius
- Font: Inter or system sans-serif
- Generous whitespace
- Subtle hover effects

### Popup UI
```
┌─────────────────────────┐
│   [Settings Gear Icon]   │
├─────────────────────────┤
│                         │
│   Website Status Area    │
│   • If blocked:          │
│     - Large "Blocked"    │
│     - Blocked reason     │
│   • If not blocked:      │
│     - Show current domain│
│     - [+ Block] button   │
│                         │
├─────────────────────────┤
│   [Focus Mode Toggle]    │
│   🧠 Focus Mode: [On/Off] │
└─────────────────────────┘
```

**Popup Logic:**
1. Get current tab URL
2. Check if matches any block rule
3. Show appropriate UI based on status
4. Settings button → Open options page

### Options Page UI
```
┌─────────────────────────────────────────┐
│  BlockSite              [Export] [Import]│
├─────────────────────────────────────────┤
│                                         │
│  🎯 Website Management                   │
│  ┌─────────────────────────────────┐   │
│  │ [Search...]             [+ Add] │   │
│  ├─────────────────────────────────┤   │
│  │ • twitter.com          [Delete]│   │
│  │ • *.youtube.com         [Delete]│   │
│  │ • reddit.com/news/*     [Delete]│   │
│  └─────────────────────────────────┘   │
│                                         │
│  🔒 Password Settings                   │
│  ┌─────────────────────────────────┐   │
│  │ [Change Password]                │   │
│  └─────────────────────────────────┘   │
│                                         │
│  📊 Statistics                          │
│  • Blocked sites: 23                   │
│  • Today's blocks: 156                 │
└─────────────────────────────────────────┘
```

### Blocked Page UI

**Design System:**
```css
Background: #F5F5F5
Text: #1A1A1A
Accent: #000000
Border: 1px solid #E5E5E5
Radius: 12px
```

**Non-Focus Mode:**
```
┌─────────────────────────┐
│                         │
│        🧠               │
│                         │
│      Focus Time         │
│                         │
│  This site is blocked   │
│                         │
│  📍 twitter.com         │
│                         │
│  ┌───────────────────┐  │
│  │ Temporary Unlock  │  │
│  ├───────────────────┤  │
│  │ ○ 1 minute       │  │
│  │ ● 5 minutes      │  │
│  │ ○ 15 minutes      │  │
│  │ ○ 30 minutes      │  │
│  └───────────────────┘  │
│                         │
│  [Unlock Access]         │
│                         │
└─────────────────────────┘
```

**Focus Mode:**
```
┌─────────────────────────┐
│                         │
│   Focus Mode Enabled     │
│                         │
│  To maintain focus,     │
│  access cannot be       │
│  unlocked during this    │
│  session.                │
│                         │
│         🔒              │
│                         │
└─────────────────────────┘
```

## SVG Icons

**Style Guidelines:**
- Stroke width: 2px
- Color: #000000
- Size: 24x24

### Settings (Gear)
```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="12" cy="12" r="3"/>
  <path d="M12 1v2m0 18v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M6.05 17.95L4.636 19.364M17.95 6.05l1.414-1.414M6.05 6.05L4.636 4.636"/>
</svg>
```

### Focus (Brain)
```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-3.04z"/>
</svg>
```

### Add (Plus)
```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <line x1="12" y1="5" x2="12" y2="19"/>
  <line x1="5" y1="12" x2="19" y2="12"/>
</svg>
```

### Delete (Trash)
```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M3 6h18"/>
  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
</svg>
```

### Unlock (Open Lock)
```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
</svg>
```

## CSS Variables System

```css
:root {
  /* Colors */
  --color-bg: #FFFFFF;
  --color-bg-secondary: #F5F5F5;
  --color-text: #1A1A1A;
  --color-text-secondary: #666666;
  --color-border: #E5E5E5;
  --color-accent: #000000;
  --color-accent-hover: #333333;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* Typography */
  --font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-size-sm: 12px;
  --font-size-base: 14px;
  --font-size-lg: 16px;
  --font-size-xl: 20px;
}
```

## Implementation Details

### Pattern Matching Logic
```typescript
// Convert wildcard pattern to declarativeNetRequest rule
function patternToRule(pattern: string): chrome.declarativeNetRequest.Rule {
  // *.twitter.com -> twitter.com/* (subdomain matching)
  // twitter.com -> twitter.com/*
  // twitter.com/ads/* -> twitter.com/ads/*
}
```

### Popup Status Detection
```typescript
async function getCurrentStatus() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url);
  const hostname = url.hostname;

  // Check if blocked
  const isBlocked = await checkIfBlocked(hostname);

  // Check if temporarily unlocked
  const isUnlocked = await checkTempUnlock(hostname);

  return { hostname, isBlocked, isUnlocked };
}
```

### Temporary Unlock Implementation
```typescript
// Add temporary unlock
async function addTempUnlock(pattern: string, duration: number) {
  const unlock = {
    pattern,
    unlockedAt: Date.now(),
    duration,
    expiresAt: Date.now() + duration
  };
  await storage.addTempUnlock(unlock);
  await updateRules(); // Update blocking rules
}

// Check if in temporary unlock period
async function isInTempUnlock(pattern: string): Promise<boolean> {
  const unlocks = await storage.getTempUnlocks();
  const now = Date.now();
  return unlocks.some(u =>
    u.pattern === pattern &&
    u.expiresAt > now
  );
}
```

## Performance Optimization

1. **Rule update batching**: Update declarativeNetRequest rules in batches
2. **Cached compiled rules**: Avoid reparsing wildcards
3. **Delayed cleanup**: Periodically clean expired unlocks instead of every access
4. **IndexedDB for large data**: Use IndexedDB if site count is very large

## Error Handling

- Password attempt limit (prevent brute force)
- Import data validation and error messages
- Website pattern format validation
- Graceful degradation: fallback if declarativeNetRequest unavailable

## Success Criteria

- Successfully blocks websites matching patterns
- Popup shows correct status for current site
- Temporary unlock works for specified duration
- Password protection prevents unauthorized changes
- Focus mode prevents all bypass attempts
- Import/export preserves all data
- Extension loads quickly (<500ms)
- Memory usage stays low (<50MB)
