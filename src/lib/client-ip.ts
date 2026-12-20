export function clientIpFromHeaders(headers: Headers): string {
  // Caddy overwrites these. Prefer them over CF-Connecting-IP, which a
  // caller can spoof if they reach the origin without going through Cloudflare.
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;

  return "unknown";
}
