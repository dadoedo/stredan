const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileVerifyResult = {
  ok: boolean;
  skipped: boolean;
  reason?: string;
};

export function turnstileSecretConfigured(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return Boolean(env.TURNSTILE_SECRET_KEY?.trim());
}

export function turnstileRequired(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (turnstileSecretConfigured(env)) return true;
  return env.NODE_ENV === "production";
}

export async function verifyTurnstileToken(input: {
  token: string;
  ip: string | null;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileVerifyResult> {
  const env = input.env ?? process.env;
  const secret = env.TURNSTILE_SECRET_KEY?.trim() ?? "";

  if (!secret) {
    if (env.NODE_ENV === "production") {
      return { ok: false, skipped: false, reason: "missing_secret" };
    }
    return { ok: true, skipped: true };
  }

  if (!input.token) {
    return { ok: false, skipped: false, reason: "missing_token" };
  }

  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", input.token);
  if (input.ip && input.ip !== "unknown") body.set("remoteip", input.ip);

  try {
    const fetchImpl = input.fetchImpl ?? fetch;
    const response = await fetchImpl(SITEVERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) {
      return { ok: false, skipped: false, reason: "siteverify_http" };
    }
    const data = (await response.json()) as { success?: boolean };
    if (data.success === true) return { ok: true, skipped: false };
    return { ok: false, skipped: false, reason: "rejected" };
  } catch {
    return { ok: false, skipped: false, reason: "siteverify_error" };
  }
}
