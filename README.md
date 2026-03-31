# BlockSite Extension

A minimal Chrome extension for blocking websites to maintain focus.

## Features

- **Blocklist Management**: Add unlimited websites to your blocklist
- **URL Pattern Matching**: Support for wildcards (e.g., `*.youtube.com`)
- **Temporary Unlock**: Temporarily unlock sites for 1, 5, 15, or 30 minutes
- **Password Protection**: Secure your settings and unlocks with a password
- **Import/Export**: Back up and restore your configuration
- **Focus Mode**: Enable focus mode to block all unlocks
- **Offline**: Works completely offline - no network required

## Installation

### Development

```bash
# Install dependencies
npm install

# Build the extension
npm run build

# Load into Chrome
1. Go to chrome://extensions/
2. Enable Developer mode
3. Click "Load unpacked"
4. Select the `dist` directory
```

### Production

Load the `dist` folder into Chrome from chrome://extensions/ after building.

## Usage

### Blocking a Site

1. Click the extension icon in the browser toolbar
2. If the current site is not blocked, click "Block [site]"
3. The site will be added to your blocklist

### Temporary Unlock

1. Visit a blocked site
2. On the blocked page, select a duration and click "Unlock"
3. If password protection is enabled, enter your password
4. The site will be accessible for the selected duration

### Focus Mode

1. Click the extension icon
2. Toggle "Focus Mode" on
3. All temporary unlocks will be disabled

### Managing Blocklist

1. Click the extension icon
2. Click the settings gear icon
3. Add/remove sites from the blocklist
4. Search to filter the list

### Password Protection

1. Go to Settings
2. Enter and confirm your new password
3. All settings changes and unlocks will require this password

### Import/Export

1. Go to Settings
2. Click "Export Configuration" to download your settings
3. Click "Import Configuration" to restore from a backup file

## Technical Details

- **Manifest Version**: V3
- **Blocking Engine**: Chrome declarativeNetRequest API (high performance)
- **Storage**: Chrome Storage API (local storage)
- **Password Security**: Web Crypto API (SHA-256 hashing)
- **Build System**: Vite + CRXJS plugin
- **Language**: TypeScript

## License

MIT
