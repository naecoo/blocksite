export interface BlockSiteConfig {
  blockedSites: BlockedSite[];
  tempUnlocks: TempUnlock[];
  version: string;
}

export interface BlockedSite {
  id: string;
  pattern: string;
  group: string;
  addedAt: number;
}

export interface TempUnlock {
  pattern: string;
  unlockedAt: number;
  duration: number;
  expiresAt: number;
}

export interface SiteStatus {
  hostname: string;
  isBlocked: boolean;
  isUnlocked: boolean;
}

