"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { canSendAnalytics } from "@/lib/analytics-policy";
import type { Locale } from "@/lib/translations";

export default function LocaleScript({ locale }: { locale: Locale }) {
  useEffect(() => {
    const path = window.location.pathname;
    const pathLocale = path === "/en" || path.startsWith("/en/") ? "en" : "sk";
    if (
      pathLocale !== locale &&
      !path.startsWith("/admin") &&
      !path.startsWith("/api")
    ) {
      window.location.reload();
      return;
    }
    document.documentElement.lang = locale;
    if (canSendAnalytics()) {
      posthog.register({ locale });
    }
  }, [locale]);

  return null;
}
