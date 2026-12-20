"use client";

import { openConsentSettings } from "@/lib/consent";
import type { Locale } from "@/lib/translations";

export function ConsentSettingsButton({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className ?? "consent-settings-btn"}
      onClick={() => openConsentSettings()}
    >
      {locale === "sk" ? "Nastavenie cookies" : "Cookie settings"}
    </button>
  );
}
