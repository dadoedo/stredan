export const CONSENT_STORAGE_KEY = "stredan-consent";
export const CONSENT_OPEN_EVENT = "stredan-consent-open";

export type ConsentChoice = "granted" | "denied";

export type ConsentState = {
  analytics_storage: ConsentChoice;
  ad_storage: ConsentChoice;
  ad_user_data: ConsentChoice;
  ad_personalization: ConsentChoice;
};

export const CONSENT_DENIED: ConsentState = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

export const CONSENT_GRANTED: ConsentState = {
  analytics_storage: "granted",
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
};

export function parseConsentChoice(value: unknown): ConsentChoice | null {
  return value === "granted" || value === "denied" ? value : null;
}

export function consentStateFor(choice: ConsentChoice): ConsentState {
  return choice === "granted" ? CONSENT_GRANTED : CONSENT_DENIED;
}

export function readStoredConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    return parseConsentChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function writeStoredConsent(choice: ConsentChoice): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage can be blocked. Consent Mode still updates for this page.
  }
}

export function applyConsentChoice(choice: ConsentChoice): void {
  writeStoredConsent(choice);
  updateGtagConsent(consentStateFor(choice));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("stredan-consent-change"));
  }
}

export function updateGtagConsent(state: ConsentState): void {
  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return;
  gtag("consent", "update", state);
}

export function openConsentSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

export function googleTagIds(env: {
  ga4Id?: string;
  adsId?: string;
}): { ga4Id: string; adsId: string; loaderId: string } {
  const ga4Id = sanitizeGoogleTagId(env.ga4Id, "G-");
  const adsId = sanitizeGoogleTagId(env.adsId, "AW-");
  return { ga4Id, adsId, loaderId: ga4Id || adsId };
}

export function sanitizeGoogleTagId(
  value: string | undefined,
  prefix: "G-" | "AW-",
): string {
  const text = value?.trim() ?? "";
  if (!text.startsWith(prefix)) return "";
  if (!/^[A-Z0-9-]+$/i.test(text) || text.length > 32) return "";
  return text;
}

export function sanitizeAdsLeadLabel(value: string | undefined): string {
  const text = value?.trim() ?? "";
  if (!text || text.length > 64) return "";
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return "";
  return text;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
