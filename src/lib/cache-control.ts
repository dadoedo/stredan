const NO_TRANSFORM = "no-transform";

/** Keep Next.js cache directives and ask Cloudflare not to rewrite HTML. */
export function withNoTransformCacheControl(
  cacheControl = "private, no-cache, no-store, max-age=0, must-revalidate",
): string {
  const parts = cacheControl
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.includes(NO_TRANSFORM)) parts.push(NO_TRANSFORM);
  return parts.join(", ");
}
