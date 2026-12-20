import { isCloudflareIp } from "@/lib/cloudflare-ips";

export function clientIpFromHeaders(headers: Headers): string {
  const realIp = headers.get("x-real-ip")?.trim() ?? "";
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const peer = realIp || forwarded;
  const cf = headers.get("cf-connecting-ip")?.trim() ?? "";

  // Caddy sets X-Real-IP to the immediate peer. Behind Cloudflare that peer is
  // an edge address, so the visitor is CF-Connecting-IP. Trust that header only
  // when the peer is Cloudflare; a direct origin hit can spoof it.
  if (cf && (!peer || isCloudflareIp(peer))) return cf;
  if (peer) return peer;
  return "unknown";
}
