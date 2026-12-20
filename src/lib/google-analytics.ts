"use client";

import { trackEvent } from "@/lib/analytics";
import {
  googleTagIds,
  sanitizeAdsLeadLabel,
} from "@/lib/consent";

export function trackLeadConversion(properties: Record<string, unknown>) {
  trackEvent("generate_lead", properties);

  if (typeof window === "undefined") return;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return;

  const { ga4Id, adsId } = googleTagIds({
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID,
    adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,
  });
  const leadLabel = sanitizeAdsLeadLabel(
    process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL,
  );

  if (ga4Id) {
    gtag("event", "generate_lead", properties);
  }
  if (adsId && leadLabel) {
    gtag("event", "conversion", { send_to: `${adsId}/${leadLabel}` });
  }
}
