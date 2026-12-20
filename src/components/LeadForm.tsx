"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { localizedHref } from "@/lib/i18n-path";
import { leadCopy } from "@/lib/lead-copy";
import {
  LEAD_OFFERS,
  parseLeadPayload,
  validateLeadInput,
  type LeadFieldErrors,
  type LeadOffer,
} from "@/lib/lead-input";
import type { Locale } from "@/lib/translations";

const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      callback?: (token: string) => void;
      "error-callback"?: () => void;
      "expired-callback"?: () => void;
      theme?: "light" | "dark" | "auto";
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileLoader: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileLoader) return turnstileLoader;

  turnstileLoader = new Promise<TurnstileApi>((resolve, reject) => {
    document
      .querySelectorAll(`script[src="${TURNSTILE_SRC}"]`)
      .forEach((node) => node.remove());

    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    const timer = window.setTimeout(() => {
      reject(new Error("Turnstile failed to load"));
    }, 8000);
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else {
        script.remove();
        reject(new Error("Turnstile failed to load"));
      }
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(script);
  }).catch((error) => {
    turnstileLoader = null;
    throw error;
  });

  return turnstileLoader;
}

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get("utm_source") ?? undefined,
    utm_medium: params.get("utm_medium") ?? undefined,
    utm_campaign: params.get("utm_campaign") ?? undefined,
  };
}

export function LeadForm({
  locale,
  defaultOffer,
  location,
}: {
  locale: Locale;
  defaultOffer?: LeadOffer;
  location: string;
}) {
  const t = leadCopy[locale];
  const formId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const widgetHostRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const [armed, setArmed] = useState(false);
  const [widgetEpoch, setWidgetEpoch] = useState(0);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [fields, setFields] = useState<LeadFieldErrors>({});
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const arm = () => setArmed(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          arm();
          observer.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(root);
    root.addEventListener("focusin", arm);
    root.addEventListener("pointerdown", arm);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", arm);
      root.removeEventListener("pointerdown", arm);
    };
  }, []);

  useEffect(() => {
    if (!armed || !siteKey || !widgetHostRef.current) return;
    let cancelled = false;

    loadTurnstile()
      .then((api) => {
        if (cancelled || !widgetHostRef.current || widgetIdRef.current) return;
        widgetIdRef.current = api.render(widgetHostRef.current, {
          sitekey: siteKey,
          theme: "light",
          callback: (value) => setToken(value),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => {
        if (!cancelled) setToken("");
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [armed, siteKey, widgetEpoch]);

  const resetTurnstile = () => {
    setToken("");
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || status === "submitting") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const offerValue = String(data.get("offer") ?? "");
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      company: String(data.get("company") ?? ""),
      message: String(data.get("message") ?? ""),
      offer: offerValue,
      stredan_hp: String(data.get("stredan_hp") ?? ""),
      locale,
      pagePath: window.location.pathname,
      ...readUtm(),
      turnstileToken: token,
    };

    const clientErrors = validateLeadInput(parseLeadPayload(payload), locale, offerValue);
    if (Object.keys(clientErrors).length > 0) {
      setStatus("error");
      setFields(clientErrors);
      return;
    }

    if (siteKey && !token) {
      setArmed(true);
      if (!widgetIdRef.current) {
        setWidgetEpoch((value) => value + 1);
        try {
          await loadTurnstile();
        } catch {
          // The next submit can retry the script load and remount the widget.
        }
      }
      setStatus("error");
      setFields({ form: t.turnstileWait });
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");
    setFields({});

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        fields?: LeadFieldErrors;
      };

      if (!response.ok || !result.ok) {
        submittingRef.current = false;
        setStatus("error");
        setFields(result.fields ?? { form: t.error });
        resetTurnstile();
        return;
      }

      const utm = readUtm();
      trackEvent("generate_lead", {
        locale,
        offer: offerValue || defaultOffer || undefined,
        page_path: window.location.pathname,
        location,
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
      });
      setStatus("success");
      form.reset();
    } catch {
      submittingRef.current = false;
      setStatus("error");
      setFields({ form: t.error });
      resetTurnstile();
    }
  }

  if (status === "success") {
    return (
      <div className="agency-lead-form" role="status">
        <p className="agency-lead-success">{t.success}</p>
      </div>
    );
  }

  return (
    <form
      ref={rootRef}
      className="agency-lead-form"
      onSubmit={onSubmit}
      noValidate
    >
      <h3 className="agency-lead-title">{t.title}</h3>
      <p className="agency-lead-lead">{t.lead}</p>

      <div className="agency-lead-grid">
        <label className="agency-lead-field" htmlFor={`${formId}-name`}>
          <span>{t.name}</span>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            aria-invalid={fields.name ? true : undefined}
            aria-describedby={fields.name ? `${formId}-name-error` : undefined}
          />
          {fields.name && (
            <em id={`${formId}-name-error`} className="agency-lead-error">
              {fields.name}
            </em>
          )}
        </label>

        <label className="agency-lead-field" htmlFor={`${formId}-email`}>
          <span>{t.email}</span>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            aria-invalid={fields.email ? true : undefined}
            aria-describedby={fields.email ? `${formId}-email-error` : undefined}
          />
          {fields.email && (
            <em id={`${formId}-email-error`} className="agency-lead-error">
              {fields.email}
            </em>
          )}
        </label>

        <label className="agency-lead-field" htmlFor={`${formId}-company`}>
          <span>{t.company}</span>
          <input
            id={`${formId}-company`}
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={160}
          />
        </label>

        <label className="agency-lead-field" htmlFor={`${formId}-offer`}>
          <span>{t.offer}</span>
          <select
            id={`${formId}-offer`}
            name="offer"
            defaultValue={defaultOffer ?? ""}
            aria-invalid={fields.offer ? true : undefined}
          >
            <option value="">{t.offerPlaceholder}</option>
            {LEAD_OFFERS.map((offer) => (
              <option key={offer} value={offer}>
                {t.offers[offer]}
              </option>
            ))}
          </select>
          {fields.offer && (
            <em className="agency-lead-error">{fields.offer}</em>
          )}
        </label>
      </div>

      <label className="agency-lead-field" htmlFor={`${formId}-message`}>
        <span>{t.message}</span>
        <textarea
          id={`${formId}-message`}
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          aria-invalid={fields.message ? true : undefined}
          aria-describedby={`${formId}-message-hint${fields.message ? ` ${formId}-message-error` : ""}`}
        />
        <small id={`${formId}-message-hint`}>{t.messageHint}</small>
        {fields.message && (
          <em id={`${formId}-message-error`} className="agency-lead-error">
            {fields.message}
          </em>
        )}
      </label>

      <div className="agency-lead-hp" aria-hidden="true">
        <label htmlFor={`${formId}-hp`}> </label>
        <input
          id={`${formId}-hp`}
          name="stredan_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {siteKey ? <div ref={widgetHostRef} className="agency-lead-turnstile" /> : null}

      {status === "error" &&
        (fields.form ||
          !(fields.name || fields.email || fields.company || fields.message || fields.offer)) && (
        <p className="agency-lead-error" role="alert">
          {fields.form ?? t.error}{" "}
          <a href="mailto:david@stredan.sk">{t.fallback}</a>
        </p>
      )}

      <div className="agency-lead-actions">
        <button
          type="submit"
          className="agency-btn-primary"
          disabled={status === "submitting"}
          aria-busy={status === "submitting"}
        >
          {status === "submitting" ? t.submitting : t.submit}
        </button>
        <p className="agency-lead-privacy">
          {t.privacy}{" "}
          <Link href={localizedHref(locale, "/privacy")}>
            {locale === "sk" ? "Súkromie" : "Privacy"}
          </Link>
        </p>
      </div>
    </form>
  );
}
