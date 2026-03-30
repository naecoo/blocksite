import type { BlockSiteConfig, BlockedSite, TempUnlock } from './types.js';
import { STORAGE_KEY, CONFIG_VERSION } from './constants.js';

const DEFAULT_CONFIG: BlockSiteConfig = {
  passwordHash: null,
  blockedSites: [],
  focusMode: false,
  tempUnlocks: [],
  version: CONFIG_VERSION,
};

export class Storage {
  static async getConfig(): Promise<BlockSiteConfig> {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    const config = result[STORAGE_KEY] as BlockSiteConfig | undefined;

    if (!config) {
      await this.setConfig(DEFAULT_CONFIG);
      return DEFAULT_CONFIG;
    }

    return config;
  }

  static async setConfig(config: BlockSiteConfig): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEY]: config });
  }

  static async updateConfig(updates: Partial<BlockSiteConfig>): Promise<BlockSiteConfig> {
    const config = await this.getConfig();
    const updated = { ...config, ...updates };
    await this.setConfig(updated);
    return updated;
  }

  static async addBlockedSite(pattern: string, group: string): Promise<BlockSiteConfig> {
    const config = await this.getConfig();
    const newSite: BlockedSite = {
      id: crypto.randomUUID(),
      pattern,
      group,
      addedAt: Date.now(),
    };

    const updated = {
      ...config,
      blockedSites: [...config.blockedSites, newSite],
    };

    await this.setConfig(updated);
    return updated;
  }

  static async removeBlockedSite(id: string): Promise<BlockSiteConfig> {
    const config = await this.getConfig();
    const updated = {
      ...config,
      blockedSites: config.blockedSites.filter((site) => site.id !== id),
    };

    await this.setConfig(updated);
    return updated;
  }

  static async addTempUnlock(pattern: string, durationMinutes: number): Promise<BlockSiteConfig> {
    const config = await this.getConfig();
    const duration = durationMinutes * 60 * 1000;
    const now = Date.now();

    const newUnlock: TempUnlock = {
      pattern,
      unlockedAt: now,
      duration,
      expiresAt: now + duration,
    };

    const updated = {
      ...config,
      tempUnlocks: [...config.tempUnlocks, newUnlock],
    };

    await this.setConfig(updated);
    return updated;
  }

  static async cleanupExpiredUnlocks(): Promise<BlockSiteConfig> {
    const config = await this.getConfig();
    const now = Date.now();

    const updated = {
      ...config,
      tempUnlocks: config.tempUnlocks.filter((u) => u.expiresAt > now),
    };

    await this.setConfig(updated);
    return updated;
  }

  static async exportConfig(): Promise<string> {
    const config = await this.getConfig();
    return JSON.stringify(config, null, 2);
  }

  static async importConfig(json: string): Promise<BlockSiteConfig> {
    try {
      const config = JSON.parse(json) as BlockSiteConfig;

      if (!config.version || !config.blockedSites) {
        throw new Error('Invalid config format');
      }

      await this.setConfig(config);
      return config;
    } catch (error) {
      throw new Error('Failed to import config: Invalid JSON');
    }
  }
}
