import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isUnlocalizedPath,
  LOCALE_COOKIE,
  LOCALE_HEADER,
  localeFromPathname,
  stripLocalePrefix,
} from "@/lib/i18n-path";
import type { Locale } from "@/lib/translations";

function isCursorProfileHost(host: string) {
  const hostname = host.split(":")[0];
  return (
    hostname === "cursor-profile.stredan.sk" ||
    hostname.startsWith("cursor-profile.")
  );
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
  const host = request.headers.get("host") ?? "";
  if (isCursorProfileHost(host)) {
    const { pathname } = request.nextUrl;
    if (
      pathname.startsWith("/_next") ||
      pathname.startsWith("/favicon") ||
      pathname.startsWith("/apple") ||
      pathname.startsWith("/site.webmanifest") ||
      pathname.startsWith("/ingest") ||
      pathname.startsWith("/api/cursor-profile")
    ) {
      return NextResponse.next();
    }
    if (pathname.startsWith("/v1/")) {
      const url = request.nextUrl.clone();
      url.pathname = `/api/cursor-profile/${pathname.slice(4)}`;
      return NextResponse.rewrite(url);
    }
    const url = request.nextUrl.clone();
    url.pathname = "/cursor-profile";
    return NextResponse.rewrite(url);
  }

  const { pathname } = request.nextUrl;
  const locale = localeFromPathname(pathname);

  if (locale === "en") {
    const stripped = stripLocalePrefix(pathname);
    if (isUnlocalizedPath(stripped) || stripped === "/llms.txt") {
      return NextResponse.next();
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
  return withLocaleCookie(response, "sk");
}
