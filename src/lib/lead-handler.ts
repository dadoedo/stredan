import { clientIpFromHeaders } from "@/lib/client-ip";
import {
  parseLeadPayload,
  validateLeadInput,
  type LeadFieldErrors,
  type ParsedLeadInput,
} from "@/lib/lead-input";
import { leadRateLimiter, type RateLimitResult } from "@/lib/lead-rate-limit";
import {
  sendLeadNotification,
  type LeadNotification,
} from "@/lib/resend";
import { verifyTurnstileToken } from "@/lib/turnstile";

export type SavedInboundLead = LeadNotification;

export type LeadHandlerDeps = {
  env?: NodeJS.ProcessEnv;
  rateLimit?: (ip: string) => RateLimitResult;
  verifyTurnstile?: (input: {
    token: string;
    ip: string | null;
  }) => Promise<{ ok: boolean; skipped?: boolean; reason?: string }>;
  saveLead: (input: ParsedLeadInput) => Promise<SavedInboundLead>;
  markEmailResult?: (
    id: string,
    result: { sent: boolean; error?: string },
  ) => Promise<void>;
  sendNotification?: (
    lead: SavedInboundLead,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
};

function json(
  body: Record<string, unknown>,
  status: number,
  headers?: HeadersInit,
) {
  return Response.json(body, { status, headers });
}

export async function handleLeadPost(
  request: Request,
  deps: LeadHandlerDeps,
): Promise<Response> {
  const env = deps.env ?? process.env;
  const ip = clientIpFromHeaders(request.headers);
  const turnstileIp =
    request.headers.get("cf-connecting-ip")?.trim() || ip;
  const limited = (deps.rateLimit ?? leadRateLimiter.check)(ip);
  if (!limited.ok) {
    return json(
      { ok: false, error: "rate_limited" },
      429,
      { "Retry-After": String(limited.retryAfterSec) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const input = parseLeadPayload(body);

  if (input.honeypot) {
    return json({ ok: true }, 200);
  }

  const errors: LeadFieldErrors = validateLeadInput(input, input.locale, raw.offer);
  if (Object.keys(errors).length > 0) {
    return json({ ok: false, error: "validation", fields: errors }, 400);
  }

  const verify =
    deps.verifyTurnstile ??
    ((args: { token: string; ip: string | null }) =>
      verifyTurnstileToken({ ...args, env }));
  const turnstile = await verify({ token: input.turnstileToken, ip: turnstileIp });
  if (!turnstile.ok) {
    const status = turnstile.reason === "missing_secret" ? 503 : 400;
    return json(
      {
        ok: false,
        error: "turnstile",
        fields: {
          form:
            input.locale === "sk"
              ? "Overenie sa nepodarilo. Skúste to znova, alebo napíšte na david@stredan.sk."
              : "Verification failed. Try again, or write to david@stredan.sk.",
        },
      },
      status,
    );
  }

  let saved: SavedInboundLead;
  try {
    saved = await deps.saveLead(input);
  } catch {
    return json({ ok: false, error: "save_failed" }, 500);
  }

  const send =
    deps.sendNotification ??
    ((lead: SavedInboundLead) => sendLeadNotification(lead, { env }));
  const emailed = await send(saved);
  if (deps.markEmailResult) {
    try {
      await deps.markEmailResult(
        saved.id,
        emailed.ok ? { sent: true } : { sent: false, error: emailed.error },
      );
    } catch {
      // The lead is already stored. Email bookkeeping must not fail the request.
    }
  } else if (!emailed.ok) {
    console.error("lead notification failed", emailed.error);
  }

  return json({ ok: true, id: saved.id }, 200);
}
