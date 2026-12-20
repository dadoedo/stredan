import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { clientIpFromHeaders } from "./client-ip";
import { isCloudflareIp } from "./cloudflare-ips";
import { handleLeadPost, type SavedInboundLead } from "./lead-handler";
import { parseLeadPayload, validateLeadInput } from "./lead-input";
import { createLeadRateLimiter } from "./lead-rate-limit";
import { verifyTurnstileToken } from "./turnstile";

function jsonRequest(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request("http://localhost/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

const validBody = {
  name: "  Jana Novak  ",
  email: "Jana@Firma.sk",
  company: " Firma s.r.o. ",
  message: "Chceme agenta na prichadzajuce dopyty.",
  offer: "pilot-agent",
  locale: "sk",
  pagePath: "/?utm_source=test",
  utm_source: "newsletter",
  utm_medium: "email",
  utm_campaign: "jar",
  turnstileToken: "token-ok",
};

describe("lead input", () => {
  test("trims, lowercases email, and rejects a bad address", () => {
    const parsed = parseLeadPayload(validBody);
    assert.equal(parsed.name, "Jana Novak");
    assert.equal(parsed.email, "jana@firma.sk");
    assert.equal(parsed.company, "Firma s.r.o.");
    const badPath = parseLeadPayload({
      ...validBody,
      pagePath: "https://evil.test",
    });
    assert.equal(badPath.pagePath, null);

    const bad = parseLeadPayload({ ...validBody, email: "not-an-email" });
    assert.equal(validateLeadInput(bad).email !== undefined, true);
  });

  test("keeps a clean page path and UTM values", () => {
    const parsed = parseLeadPayload({
      ...validBody,
      pagePath: "/en/offers/ai-audit",
    });
    assert.equal(parsed.pagePath, "/en/offers/ai-audit");
    assert.equal(parsed.utmSource, "newsletter");
    assert.equal(parsed.utmMedium, "email");
    assert.equal(parsed.utmCampaign, "jar");
  });

  test("keeps click ids, landing path, and referrer after sanitizing", () => {
    const parsed = parseLeadPayload({
      ...validBody,
      utm_term: "  agent  ",
      utm_content: "hero",
      gclid: "Cj0KCQ",
      fbclid: "fb.1",
      msclkid: "ms-1",
      landingPath: "/?utm_source=newsletter",
      referrer: "https://www.google.com/",
    });
    assert.equal(parsed.utmTerm, "agent");
    assert.equal(parsed.utmContent, "hero");
    assert.equal(parsed.gclid, "Cj0KCQ");
    assert.equal(parsed.fbclid, "fb.1");
    assert.equal(parsed.msclkid, "ms-1");
    assert.equal(parsed.landingPath, "/?utm_source=newsletter");
    assert.equal(parsed.referrer, "https://www.google.com/");

    const unsafe = parseLeadPayload({
      ...validBody,
      landingPath: "https://evil.test",
      gclid: "x".repeat(250),
    });
    assert.equal(unsafe.landingPath, null);
    assert.equal(unsafe.gclid?.length, 200);
  });
});

describe("cloudflare IPs", () => {
  test("recognizes published Cloudflare proxy ranges", () => {
    assert.equal(isCloudflareIp("104.16.12.34"), true);
    assert.equal(isCloudflareIp("198.51.100.8"), false);
    assert.equal(isCloudflareIp("2606:4700::1"), true);
  });
});

describe("client IP", () => {
  test("uses the visitor IP from Cloudflare and ignores a spoofed header on a direct hit", () => {
    assert.equal(
      clientIpFromHeaders(
        new Headers({
          "cf-connecting-ip": " 203.0.113.9 ",
          "x-real-ip": "198.51.100.8",
        }),
      ),
      "198.51.100.8",
    );
    assert.equal(
      clientIpFromHeaders(
        new Headers({
          "cf-connecting-ip": "203.0.113.9",
          "x-real-ip": "104.16.12.34",
        }),
      ),
      "203.0.113.9",
    );
    assert.equal(
      clientIpFromHeaders(
        new Headers({ "x-forwarded-for": "198.51.100.1, 192.0.2.1" }),
      ),
      "198.51.100.1",
    );
  });
});

describe("POST /api/lead handler", () => {
  test("rejects invalid input without saving", async () => {
    let saved = 0;
    const response = await handleLeadPost(
      jsonRequest({ name: "", email: "bad", message: "x" }),
      {
        env: { NODE_ENV: "test" },
        rateLimit: () => ({ ok: true }),
        saveLead: async () => {
          saved += 1;
          throw new Error("should not save");
        },
      },
    );
    assert.equal(response.status, 400);
    assert.equal(saved, 0);
    const payload = (await response.json()) as { error: string };
    assert.equal(payload.error, "validation");
  });

  test("honeypot is accepted silently and not stored", async () => {
    let saved = 0;
    let mailed = 0;
    const response = await handleLeadPost(
      jsonRequest({ ...validBody, stredan_hp: "https://spam.test" }),
      {
        env: { NODE_ENV: "test" },
        rateLimit: () => ({ ok: true }),
        saveLead: async () => {
          saved += 1;
          throw new Error("should not save");
        },
        sendNotification: async () => {
          mailed += 1;
          return { ok: true };
        },
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(saved, 0);
    assert.equal(mailed, 0);
  });

  test("Turnstile failure does not save", async () => {
    let saved = 0;
    const response = await handleLeadPost(jsonRequest(validBody), {
      env: { NODE_ENV: "production", TURNSTILE_SECRET_KEY: "secret" },
      rateLimit: () => ({ ok: true }),
      verifyTurnstile: async () => ({ ok: false, reason: "rejected" }),
      saveLead: async () => {
        saved += 1;
        throw new Error("should not save");
      },
    });
    assert.equal(response.status, 400);
    assert.equal(saved, 0);
  });

  test("production without a Turnstile secret fails closed", async () => {
    const result = await verifyTurnstileToken({
      token: "token",
      ip: "203.0.113.9",
      env: { NODE_ENV: "production" },
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "missing_secret");
  });

  test("siteverify success and failure are honored", async () => {
    const ok = await verifyTurnstileToken({
      token: "token",
      ip: "203.0.113.9",
      env: { NODE_ENV: "production", TURNSTILE_SECRET_KEY: "secret" },
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: true }), { status: 200 }),
    });
    assert.equal(ok.ok, true);

    const rejected = await verifyTurnstileToken({
      token: "token",
      ip: "203.0.113.9",
      env: { NODE_ENV: "production", TURNSTILE_SECRET_KEY: "secret" },
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: false }), { status: 200 }),
    });
    assert.equal(rejected.ok, false);
  });

  test("rate limiting returns 429", async () => {
    const limiter = createLeadRateLimiter({ max: 1, windowMs: 60_000 });
    const deps = {
      env: { NODE_ENV: "test" } as NodeJS.ProcessEnv,
      rateLimit: (ip: string) => limiter.check(ip),
      saveLead: async (input: ReturnType<typeof parseLeadPayload>) =>
        ({
          id: "lead_1",
          name: input.name,
          email: input.email,
          company: input.company,
          message: input.message,
          offer: input.offer,
          locale: input.locale,
          pagePath: input.pagePath,
          utmSource: input.utmSource,
          utmMedium: input.utmMedium,
          utmCampaign: input.utmCampaign,
          utmTerm: input.utmTerm,
          utmContent: input.utmContent,
          gclid: input.gclid,
          fbclid: input.fbclid,
          msclkid: input.msclkid,
          landingPath: input.landingPath,
          referrer: input.referrer,
        }) satisfies SavedInboundLead,
      sendNotification: async () => ({ ok: true as const }),
    };

    const first = await handleLeadPost(
      jsonRequest(validBody, { "x-real-ip": "203.0.113.10" }),
      deps,
    );
    const second = await handleLeadPost(
      jsonRequest(validBody, { "x-real-ip": "203.0.113.10" }),
      deps,
    );
    assert.equal(first.status, 200);
    assert.equal(second.status, 429);
  });

  test("saves a valid lead and keeps it if email fails", async () => {
    const stored: SavedInboundLead[] = [];
    const marks: Array<{ id: string; sent: boolean; error?: string }> = [];

    const response = await handleLeadPost(
      jsonRequest(
        { ...validBody, pagePath: "/en" },
        { "x-forwarded-for": "198.51.100.20" },
      ),
      {
        env: { NODE_ENV: "test" },
        rateLimit: () => ({ ok: true }),
        verifyTurnstile: async () => ({ ok: true, skipped: true }),
        saveLead: async (input) => {
          const row = {
            id: "lead_saved",
            name: input.name,
            email: input.email,
            company: input.company,
            message: input.message,
            offer: input.offer,
            locale: input.locale,
            pagePath: input.pagePath,
            utmSource: input.utmSource,
            utmMedium: input.utmMedium,
            utmCampaign: input.utmCampaign,
            utmTerm: input.utmTerm,
            utmContent: input.utmContent,
            gclid: input.gclid,
            fbclid: input.fbclid,
            msclkid: input.msclkid,
            landingPath: input.landingPath,
            referrer: input.referrer,
          };
          stored.push(row);
          return row;
        },
        sendNotification: async () => ({
          ok: false,
          error: "Resend HTTP 500",
        }),
        markEmailResult: async (id, result) => {
          marks.push({ id, ...result });
        },
      },
    );

    assert.equal(response.status, 200);
    assert.equal(stored.length, 1);
    assert.equal(stored[0]?.email, "jana@firma.sk");
    assert.equal(stored[0]?.pagePath, "/en");
    assert.equal(stored[0]?.utmSource, "newsletter");
    assert.deepEqual(marks, [
      { id: "lead_saved", sent: false, error: "Resend HTTP 500" },
    ]);
  });
});
