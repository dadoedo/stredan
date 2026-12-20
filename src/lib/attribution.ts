export const ATTRIBUTION_STORAGE_KEY = "stredan-attribution";

export const ATTRIBUTION_LIMITS = {
  utm: 120,
  clickId: 200,
  landingPath: 300,
  referrer: 500,
} as const;

export type Attribution = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  gclid: string | null;
  fbclid: string | null;
  msclkid: string | null;
  landingPath: string | null;
  referrer: string | null;
};

export const EMPTY_ATTRIBUTION: Attribution = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  utm_term: null,
  utm_content: null,
  gclid: null,
  fbclid: null,
  msclkid: null,
  landingPath: null,
  referrer: null,
};

const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

const CLICK_KEYS = ["gclid", "fbclid", "msclkid"] as const;

function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(CONTROL_RE, "").trim().slice(0, max);
  return text ? text : null;
}

export function sanitizeLandingPath(value: unknown): string | null {
  const text = clean(value, ATTRIBUTION_LIMITS.landingPath);
  if (!text || !text.startsWith("/")) return null;
  if (text.startsWith("//") || text.includes("://")) return null;
  return text;
}

export function sanitizeReferrer(value: unknown): string | null {
  return clean(value, ATTRIBUTION_LIMITS.referrer);
}

export function parseAttribution(value: unknown): Attribution {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    utm_source: clean(raw.utm_source ?? raw.utmSource, ATTRIBUTION_LIMITS.utm),
    utm_medium: clean(raw.utm_medium ?? raw.utmMedium, ATTRIBUTION_LIMITS.utm),
    utm_campaign: clean(raw.utm_campaign ?? raw.utmCampaign, ATTRIBUTION_LIMITS.utm),
    utm_term: clean(raw.utm_term ?? raw.utmTerm, ATTRIBUTION_LIMITS.utm),
    utm_content: clean(raw.utm_content ?? raw.utmContent, ATTRIBUTION_LIMITS.utm),
    gclid: clean(raw.gclid, ATTRIBUTION_LIMITS.clickId),
    fbclid: clean(raw.fbclid, ATTRIBUTION_LIMITS.clickId),
    msclkid: clean(raw.msclkid, ATTRIBUTION_LIMITS.clickId),
    landingPath: sanitizeLandingPath(raw.landingPath ?? raw.landing_path),
    referrer: sanitizeReferrer(raw.referrer),
  };
}

export function attributionFromLocation(input: {
  search: string;
  pathname: string;
  referrer: string;
}): Attribution {
  const params = new URLSearchParams(
    input.search.startsWith("?") ? input.search.slice(1) : input.search,
  );
  const landing = `${input.pathname}${input.search || ""}`;
  return parseAttribution({
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
    utm_term: params.get("utm_term"),
    utm_content: params.get("utm_content"),
    gclid: params.get("gclid"),
    fbclid: params.get("fbclid"),
    msclkid: params.get("msclkid"),
    landingPath: landing,
    referrer: input.referrer,
  });
}

export function mergeFirstTouch(
  stored: Attribution | null,
  incoming: Attribution,
): Attribution {
  if (!stored) return incoming;

  const merged: Attribution = { ...stored };
  for (const key of [...UTM_KEYS, ...CLICK_KEYS]) {
    if (!merged[key] && incoming[key]) merged[key] = incoming[key];
  }
  return merged;
}

export function readStoredAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    return parseAttribution(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function writeStoredAttribution(value: Attribution): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Private mode can block sessionStorage. The form still submits without it.
  }
}

export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return EMPTY_ATTRIBUTION;
  const incoming = attributionFromLocation({
    search: window.location.search,
    pathname: window.location.pathname,
    referrer: document.referrer,
  });
  const merged = mergeFirstTouch(readStoredAttribution(), incoming);
  writeStoredAttribution(merged);
  return merged;
}

export function currentAttribution(): Attribution {
  return readStoredAttribution() ?? captureAttribution();
}

export function attributionPayload(value: Attribution): Record<string, string> {
  const payload: Record<string, string> = {};
  for (const [key, field] of Object.entries(value)) {
    if (field) payload[key] = field;
  }
  return payload;
}

export function presentAttributionFields(
  value: Attribution,
): Array<{ key: keyof Attribution; value: string }> {
  return (Object.keys(EMPTY_ATTRIBUTION) as Array<keyof Attribution>)
    .filter((key) => Boolean(value[key]))
    .map((key) => ({ key, value: value[key] as string }));
}
