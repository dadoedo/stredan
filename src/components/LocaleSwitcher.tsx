"use client";

import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n-path";
import { ui, type Locale } from "@/lib/translations";
import { trackEvent } from "@/lib/analytics";

type LocaleSwitcherProps = {
  locale: Locale;
  className?: string;
};

function currentLocaleHref(pathname: string, target: Locale) {
  if (typeof window === "undefined") {
    return switchLocalePath(pathname, target);
  }
  return `${switchLocalePath(window.location.pathname, target)}${window.location.search}${window.location.hash}`;
}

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
      onClick={(event) => {
        trackEvent("locale_changed", { from: locale, to: otherLocale });
        const next = currentLocaleHref(pathname, otherLocale);
        if (next !== href) {
          event.preventDefault();
          window.location.assign(next);
        }
      }}
    >
      {otherLocale === "sk" ? "SK" : "EN"}
    </a>
  );
}
