"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n-path";
import { ui, type Locale } from "@/lib/translations";
import { trackEvent } from "@/lib/analytics";

type LocaleSwitcherProps = {
  locale: Locale;
  className?: string;
};

function hrefWithCurrentLocation(pathname: string, target: Locale) {
  return `${switchLocalePath(pathname, target)}${window.location.search}${window.location.hash}`;
}

export default function LocaleSwitcher({ locale, className }: LocaleSwitcherProps) {
  const otherLocale: Locale = locale === "sk" ? "en" : "sk";
  const t = ui[locale];
  const pathname = usePathname() || "/";
  const [href, setHref] = useState(() => switchLocalePath(pathname, otherLocale));

  useEffect(() => {
    const updateHref = () => {
      setHref(hrefWithCurrentLocation(window.location.pathname, otherLocale));
    };
    updateHref();
    window.addEventListener("hashchange", updateHref);
    window.addEventListener("popstate", updateHref);
    return () => {
      window.removeEventListener("hashchange", updateHref);
      window.removeEventListener("popstate", updateHref);
    };
  }, [otherLocale, pathname]);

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
