const TRAILING_SLASH_SKIP_PREFIXES = [
  "/ingest",
  "/api",
  "/admin",
  "/_next",
] as const;

export function shouldSkipTrailingSlashRedirect(pathname: string): boolean {
  return TRAILING_SLASH_SKIP_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function trailingSlashRedirectPathname(pathname: string): string | null {
  if (pathname === "/" || !pathname.endsWith("/")) return null;
  if (shouldSkipTrailingSlashRedirect(pathname)) return null;
  const stripped = pathname.replace(/\/+$/, "");
  return stripped === "" ? "/" : stripped;
}

export function shouldRedirectTrailingSlash(
  method: string,
  pathname: string,
): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  return trailingSlashRedirectPathname(pathname) !== null;
}

export function trailingSlashRedirectUrl(
  method: string,
  url: URL,
): URL | null {
  if (!shouldRedirectTrailingSlash(method, url.pathname)) return null;
  const destination = new URL(url);
  destination.pathname = trailingSlashRedirectPathname(url.pathname) ?? url.pathname;
  return destination;
}
