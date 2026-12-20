import type { Locale } from "@/lib/translations";

export const LOCALE_HEADER = "x-stredan-locale";
export const LOCALE_COOKIE = "NEXT_LOCALE";

const UNLOCALIZED_PREFIXES = [
  "/admin",
  "/api",
  "/ingest",
  "/_next",
  "/cursor-profile",
] as const;

export function isUnlocalizedPath(pathname: string): boolean {
  return UNLOCALIZED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function localeFromPathname(pathname: string): Locale {
  if (pathname === "/en" || pathname === "/en/" || pathname.startsWith("/en/")) {
    return "en";
  }
  return "sk";
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === "/en" || pathname === "/en/") return "/";
  if (pathname.startsWith("/en/")) {
    const stripped = pathname.slice(3);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
  return pathname || "/";
}

export function localePath(locale: Locale, path: string): string {
  const normalized = normalizePath(path);
  if (isUnlocalizedPath(normalized)) return normalized;
  if (locale === "en") {
    return normalized === "/" ? "/en" : `/en${normalized}`;
  }
  return normalized;
}

export function localizedHref(locale: Locale, href: string): string {
  if (!href.startsWith("/")) return href;

  const hashIndex = href.indexOf("#");
  const pathWithQuery = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const queryIndex = pathWithQuery.indexOf("?");
  const path = queryIndex >= 0 ? pathWithQuery.slice(0, queryIndex) : pathWithQuery;
  const query = queryIndex >= 0 ? pathWithQuery.slice(queryIndex) : "";
  const localized = localePath(locale, path || "/");
  return `${localized}${query}${hash}`;
}

export function switchLocalePath(
  pathname: string,
  target: Locale,
  hash = "",
): string {
  const stripped = stripLocalePrefix(pathname);
  const localized = localePath(target, stripped);
  if (!hash) return localized;
  return `${localized}${hash.startsWith("#") ? hash : `#${hash}`}`;
}

export function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  if (withSlash.length > 1 && withSlash.endsWith("/")) {
    return withSlash.slice(0, -1);
  }
  return withSlash;
}
