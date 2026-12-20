export type InboundAttribution = {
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
  pagePath?: string | null;
};

const LABELS: Array<{ key: keyof InboundAttribution; label: string }> = [
  { key: "utmSource", label: "utm_source" },
  { key: "utmMedium", label: "utm_medium" },
  { key: "utmCampaign", label: "utm_campaign" },
  { key: "utmTerm", label: "utm_term" },
  { key: "utmContent", label: "utm_content" },
  { key: "gclid", label: "gclid" },
  { key: "fbclid", label: "fbclid" },
  { key: "msclkid", label: "msclkid" },
  { key: "landingPath", label: "landingPath" },
  { key: "referrer", label: "referrer" },
];

export function presentInboundAttribution(
  row: InboundAttribution,
): Array<{ label: string; value: string }> {
  return LABELS.flatMap(({ key, label }) => {
    const value = row[key];
    return value ? [{ label, value }] : [];
  });
}

export function inboundAttributionSummary(row: InboundAttribution): string {
  const parts = [
    row.utmSource,
    row.utmMedium,
    row.utmCampaign,
    row.gclid ? "gclid" : null,
    row.fbclid ? "fbclid" : null,
    row.msclkid ? "msclkid" : null,
  ].filter(Boolean);
  return parts.join(" / ");
}
