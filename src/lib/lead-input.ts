export const LEAD_OFFERS = ["pilot-agent", "ai-audit", "other"] as const;
export type LeadOffer = (typeof LEAD_OFFERS)[number];

export const LEAD_LOCALES = ["sk", "en"] as const;
export type LeadLocale = (typeof LEAD_LOCALES)[number];

export const LEAD_LIMITS = {
  name: 120,
  email: 254,
  company: 160,
  messageMin: 10,
  messageMax: 4000,
  pagePath: 300,
  utm: 120,
  clickId: 200,
  landingPath: 300,
  referrer: 500,
  token: 2048,
  honeypot: 200,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export type LeadFieldErrors = Partial<
  Record<"name" | "email" | "company" | "message" | "offer" | "form", string>
>;

export type ParsedLeadInput = {
  name: string;
  email: string;
  company: string | null;
  message: string;
  offer: LeadOffer | null;
  locale: LeadLocale;
  pagePath: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  gclid: string | null;
  fbclid: string | null;
  msclkid: string | null;
  landingPath: string | null;
  referrer: string | null;
  honeypot: string;
  turnstileToken: string;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function cleanText(value: unknown, max: number): string {
  return asString(value).replace(CONTROL_RE, "").trim().slice(0, max);
}

function cleanOptional(value: unknown, max: number): string | null {
  const text = cleanText(value, max);
  return text ? text : null;
}

export function isLeadOffer(value: string): value is LeadOffer {
  return (LEAD_OFFERS as readonly string[]).includes(value);
}

export function parseLeadPayload(body: unknown): ParsedLeadInput {
  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const localeRaw = cleanText(raw.locale, 8).toLowerCase();
  const offerRaw = cleanText(raw.offer, 40);

  return {
    name: cleanText(raw.name, LEAD_LIMITS.name),
    email: cleanText(raw.email, LEAD_LIMITS.email).toLowerCase(),
    company: cleanOptional(raw.company, LEAD_LIMITS.company),
    message: cleanText(raw.message, LEAD_LIMITS.messageMax),
    offer: offerRaw && isLeadOffer(offerRaw) ? offerRaw : null,
    locale: localeRaw === "en" ? "en" : "sk",
    pagePath: sanitizePagePath(raw.pagePath ?? raw.page_path),
    utmSource: cleanOptional(raw.utmSource ?? raw.utm_source, LEAD_LIMITS.utm),
    utmMedium: cleanOptional(raw.utmMedium ?? raw.utm_medium, LEAD_LIMITS.utm),
    utmCampaign: cleanOptional(raw.utmCampaign ?? raw.utm_campaign, LEAD_LIMITS.utm),
    utmTerm: cleanOptional(raw.utmTerm ?? raw.utm_term, LEAD_LIMITS.utm),
    utmContent: cleanOptional(raw.utmContent ?? raw.utm_content, LEAD_LIMITS.utm),
    gclid: cleanOptional(raw.gclid, LEAD_LIMITS.clickId),
    fbclid: cleanOptional(raw.fbclid, LEAD_LIMITS.clickId),
    msclkid: cleanOptional(raw.msclkid, LEAD_LIMITS.clickId),
    landingPath: sanitizeLandingPath(raw.landingPath ?? raw.landing_path),
    referrer: cleanOptional(raw.referrer, LEAD_LIMITS.referrer),
    honeypot: cleanText(raw.stredan_hp, LEAD_LIMITS.honeypot),
    turnstileToken: cleanText(
      raw.turnstileToken ?? raw["cf-turnstile-response"],
      LEAD_LIMITS.token,
    ),
  };
}

export function sanitizePagePath(value: unknown): string | null {
  const text = cleanText(value, LEAD_LIMITS.pagePath);
  if (!text.startsWith("/")) return null;
  if (text.startsWith("//") || text.includes("://")) return null;
  return text;
}

export function sanitizeLandingPath(value: unknown): string | null {
  const text = cleanText(value, LEAD_LIMITS.landingPath);
  if (!text.startsWith("/")) return null;
  if (text.startsWith("//") || text.includes("://")) return null;
  return text;
}

export function validateLeadInput(
  input: ParsedLeadInput,
  locale: LeadLocale = input.locale,
  rawOffer?: unknown,
): LeadFieldErrors {
  const errors: LeadFieldErrors = {};
  const sk = locale === "sk";

  if (!input.name) {
    errors.name = sk ? "Zadajte meno." : "Enter your name.";
  }

  if (!input.email) {
    errors.email = sk ? "Zadajte pracovný e-mail." : "Enter a work email.";
  } else if (!EMAIL_RE.test(input.email)) {
    errors.email = sk ? "E-mail nemá platný tvar." : "That email does not look valid.";
  }

  if (input.message.length < LEAD_LIMITS.messageMin) {
    errors.message = sk
      ? "Napíšte aspoň krátku vetu o procese alebo otázke."
      : "Write at least a short sentence about the process or question.";
  }

  if (offerFromUnknown(rawOffer) === "invalid") {
    errors.offer = sk ? "Vyberte platnú ponuku." : "Choose a valid offer.";
  }

  return errors;
}

export function offerFromUnknown(value: unknown): LeadOffer | null | "invalid" {
  const text = cleanText(value, 40);
  if (!text) return null;
  return isLeadOffer(text) ? text : "invalid";
}
