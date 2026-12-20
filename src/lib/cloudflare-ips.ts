// Official Cloudflare proxy ranges from https://www.cloudflare.com/ips/
const CLOUDFLARE_CIDRS = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
] as const;

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = (value << 8) + octet;
  }
  return value >>> 0;
}

function expandIpv6(ip: string): number[] | null {
  const raw = ip.toLowerCase();
  if (!raw.includes(":")) return null;
  const [head, tail] = raw.split("::");
  const headParts = head ? head.split(":") : [];
  const tailParts = tail ? tail.split(":") : [];
  if (raw.includes("::")) {
    const missing = 8 - headParts.length - tailParts.length;
    if (missing < 0) return null;
    const parts = [...headParts, ...Array(missing).fill("0"), ...tailParts];
    if (parts.length !== 8) return null;
    return parts.map((part) => Number.parseInt(part || "0", 16));
  }
  const parts = raw.split(":");
  if (parts.length !== 8) return null;
  return parts.map((part) => Number.parseInt(part || "0", 16));
}

function ipv4InCidr(ip: string, cidr: string): boolean {
  const [base, bitsRaw] = cidr.split("/");
  const ipInt = ipv4ToInt(ip);
  const baseInt = ipv4ToInt(base ?? "");
  const bits = Number(bitsRaw);
  if (ipInt == null || baseInt == null || !Number.isInteger(bits)) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

function ipv6InCidr(ip: string, cidr: string): boolean {
  const [base, bitsRaw] = cidr.split("/");
  const ipParts = expandIpv6(ip);
  const baseParts = expandIpv6(base ?? "");
  const bits = Number(bitsRaw);
  if (!ipParts || !baseParts || !Number.isInteger(bits)) return false;
  let remaining = bits;
  for (let i = 0; i < 8; i += 1) {
    if (remaining <= 0) return true;
    const take = Math.min(16, remaining);
    const mask = take === 16 ? 0xffff : (0xffff << (16 - take)) & 0xffff;
    if ((ipParts[i]! & mask) !== (baseParts[i]! & mask)) return false;
    remaining -= take;
  }
  return true;
}

export function isCloudflareIp(ip: string): boolean {
  const value = ip.trim().toLowerCase();
  if (!value) return false;
  return CLOUDFLARE_CIDRS.some((cidr) =>
    cidr.includes(":") ? ipv6InCidr(value, cidr) : ipv4InCidr(value, cidr),
  );
}
