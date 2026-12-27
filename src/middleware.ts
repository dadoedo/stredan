import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isUnlocalizedPath,
  LOCALE_COOKIE,
  LOCALE_HEADER,
  localeFromPathname,
  stripLocalePrefix,
} from "@/lib/i18n-path";
import { trailingSlashRedirectUrl } from "@/lib/trailing-slash";
import type { Locale } from "@/lib/translations";

const NOINDEX_ROBOTS = "noindex, nofollow";

function isCursorProfileHost(host: string) {
  const hostname = host.split(":")[0];
  return (
    hostname === "cursor-profile.stredan.sk" ||
    hostname.startsWith("cursor-profile.")
  );
}

function isCursorProfilePagePath(pathname: string) {
  const path = stripLocalePrefix(pathname);
  return path === "/cursor-profile" || path.startsWith("/cursor-profile/");
}

function withNoIndex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", NOINDEX_ROBOTS);
  return response;
}

function withLocaleRequest(request: NextRequest, locale: Locale, pathname: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale);
  requestHeaders.set("x-stredan-pathname", pathname);
  return requestHeaders;
}

function withLocaleCookie(response: NextResponse, locale: Locale) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // NextURL keeps the request trailing slash when formatting href, so build
  // the Location from a plain URL.
  const trailingSlashDestination = trailingSlashRedirectUrl(
    request.method,
    new URL(request.url),
  );
  if (trailingSlashDestination) {
    return NextResponse.redirect(trailingSlashDestination, 308);
  }

  const host = request.headers.get("host") ?? "";
  if (isCursorProfileHost(host)) {
    if (
      pathname.startsWith("/_next") ||
      pathname.startsWith("/favicon") ||
      pathname.startsWith("/apple") ||
      pathname.startsWith("/site.webmanifest") ||
      pathname.startsWith("/ingest") ||
      pathname.startsWith("/api/cursor-profile")
    ) {
      return withNoIndex(NextResponse.next());
    }
    if (pathname.startsWith("/v1/")) {
      const url = request.nextUrl.clone();
      url.pathname = `/api/cursor-profile/${pathname.slice(4)}`;
      return withNoIndex(NextResponse.rewrite(url));
    }
    const url = request.nextUrl.clone();
    url.pathname = "/cursor-profile";
    return withNoIndex(NextResponse.rewrite(url));
  }

  const locale = localeFromPathname(pathname);
  const noIndexPage = isCursorProfilePagePath(pathname);

  if (locale === "en") {
    const stripped = stripLocalePrefix(pathname);
    if (isUnlocalizedPath(stripped) || stripped === "/llms.txt") {
      const response = NextResponse.next();
      return noIndexPage ? withNoIndex(response) : response;
    }

    const url = request.nextUrl.clone();
    url.pathname = stripped;
    const response = NextResponse.rewrite(url, {
      request: { headers: withLocaleRequest(request, "en", pathname) },
    });
    return withLocaleCookie(response, "en");
  }

  const response = NextResponse.next({
    request: { headers: withLocaleRequest(request, "sk", pathname) },
  });
  return withLocaleCookie(
    noIndexPage ? withNoIndex(response) : response,
    "sk",
  );
}
