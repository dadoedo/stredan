const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Stredan <hello@stredan.sk>";
export const LEAD_NOTIFY_TO = "david@stredan.sk";

export type LeadNotification = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  offer: string | null;
  locale: string;
  pagePath: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm?: string | null;
  utmContent?: string | null;
  gclid?: string | null;
  fbclid?: string | null;
  msclkid?: string | null;
  landingPath?: string | null;
  referrer?: string | null;
};

function attributionSummary(lead: LeadNotification): string {
  return (
    [
      lead.utmSource,
      lead.utmMedium,
      lead.utmCampaign,
      lead.utmTerm,
      lead.utmContent,
      lead.gclid ? `gclid=${lead.gclid}` : null,
      lead.fbclid ? `fbclid=${lead.fbclid}` : null,
      lead.msclkid ? `msclkid=${lead.msclkid}` : null,
      lead.landingPath,
      lead.referrer,
    ]
      .filter(Boolean)
      .join(" / ") || "—"
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function leadNotificationSubject(lead: LeadNotification): string {
  const offer = lead.offer ? ` · ${lead.offer}` : "";
  return `Nový dopyt zo stredan.sk${offer}`;
}

export function leadNotificationText(lead: LeadNotification): string {
  return [
    `Meno: ${lead.name}`,
    `E-mail: ${lead.email}`,
    `Firma: ${lead.company ?? "—"}`,
    `Ponuka: ${lead.offer ?? "—"}`,
    `Jazyk: ${lead.locale}`,
    `Stránka: ${lead.pagePath ?? "—"}`,
    `Zdroj: ${attributionSummary(lead)}`,
    "",
    lead.message,
    "",
    `ID: ${lead.id}`,
  ].join("\n");
}

export function leadNotificationHtml(lead: LeadNotification): string {
  const rows = [
    ["Meno", lead.name],
    ["E-mail", lead.email],
    ["Firma", lead.company ?? "—"],
    ["Ponuka", lead.offer ?? "—"],
    ["Jazyk", lead.locale],
    ["Stránka", lead.pagePath ?? "—"],
    ["Zdroj", attributionSummary(lead)],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#5c5854">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<p>Nový dopyt z webu stredan.sk.</p><table>${rows}</table><p style="white-space:pre-wrap">${escapeHtml(lead.message)}</p><p>ID: ${escapeHtml(lead.id)}</p>`;
}

export async function sendLeadNotification(
  lead: LeadNotification,
  options: {
    env?: NodeJS.ProcessEnv;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const env = options.env ?? process.env;
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not set" };
  }

  const from = env.RESEND_FROM?.trim() || DEFAULT_FROM;

  try {
    const fetchImpl = options.fetchImpl ?? fetch;
    const response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [LEAD_NOTIFY_TO],
        reply_to: lead.email,
        subject: leadNotificationSubject(lead),
        text: leadNotificationText(lead),
        html: leadNotificationHtml(lead),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Resend HTTP ${response.status}${detail ? `: ${detail.slice(0, 180)}` : ""}`,
      };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Resend request failed",
    };
  }
}
