import { BLOCKED_PAGE_URL } from './constants.js';

export function patternToRegex(pattern: string): RegExp {
  let regexPattern = pattern;

  // Replace * with .*
  regexPattern = regexPattern.replace(/\*/g, '.*');

  // Escape special regex characters except *
  const specialChars = /[.+?^${}()|[\]\\]/g;
  regexPattern = regexPattern.replace(specialChars, '\\$&');

  return new RegExp(`^${regexPattern}$`, 'i');
}

export function hostnameMatchesPattern(hostname: string, pattern: string): boolean {
  const regex = patternToRegex(pattern);

  if (pattern.includes('*')) {
    return regex.test(hostname);
  }

  // Exact match or starts with pattern
  return hostname === pattern || hostname.endsWith(`.${pattern}`);
}

export function urlMatchesPattern(url: string, pattern: string): boolean {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;

    // Pattern includes path
    if (pattern.includes('/')) {
      const patternUrl = new URL(pattern.startsWith('http') ? pattern : `https://${pattern}`);
      const hostnameMatches = hostnameMatchesPattern(hostname, patternUrl.hostname);
      const pathMatches = urlObj.pathname.startsWith(patternUrl.pathname);
      return hostnameMatches && pathMatches;
    }

    return hostnameMatchesPattern(hostname, pattern);
  } catch {
    return false;
  }
}

export function patternToDeclarativeRule(
  pattern: string,
  ruleId: number,
  redirectUrl: string
): chrome.declarativeNetRequest.Rule {
  const rule: chrome.declarativeNetRequest.Rule = {
    id: ruleId,
    priority: 1,
    action: {
      type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
      redirect: { regexSubstitution: redirectUrl },
    },
    condition: {
      urlFilter: pattern,
      resourceTypes: ['main_frame'],
    },
  };

  return rule;
}
