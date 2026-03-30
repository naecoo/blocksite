export interface BlockSiteConfig {
  passwordHash: string | null;
  blockedSites: BlockedSite[];
  focusMode: boolean;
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

export type TempUnlockDuration = 1 | 5 | 15 | 30; // minutes
