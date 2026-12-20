"use client";

import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n-path";
import { ui, type Locale } from "@/lib/translations";
import { trackEvent } from "@/lib/analytics";

type LocaleSwitcherProps = {
  locale: Locale;
  className?: string;
};

export default function LocaleSwitcher({ locale, className }: LocaleSwitcherProps) {
  const otherLocale: Locale = locale === "sk" ? "en" : "sk";
  const t = ui[locale];
  const pathname = usePathname() || "/";
  const href = switchLocalePath(pathname, otherLocale);

  return (
    <a
      href={href}
      hrefLang={otherLocale}
      aria-label={otherLocale === "sk" ? t.switchToSlovak : t.switchToEnglish}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm transition-colors hover:opacity-80 ${className ?? "text-muted hover:text-foreground"}`}
      onClick={() =>
        trackEvent("locale_changed", { from: locale, to: otherLocale })
      }
    >
      {otherLocale === "sk" ? "SK" : "EN"}
    </a>
  );
}
