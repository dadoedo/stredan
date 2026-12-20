"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  applyConsentChoice,
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  parseConsentChoice,
  type ConsentChoice,
} from "@/lib/consent";
import { isUnlocalizedPath, localizedHref } from "@/lib/i18n-path";
import type { Locale } from "@/lib/translations";

type BannerSnapshot = {
  ready: boolean;
  hiddenPath: boolean;
  choice: ConsentChoice | null;
  forcedOpen: boolean;
};

let snapshot: BannerSnapshot = {
  ready: false,
  hiddenPath: false,
  choice: null,
  forcedOpen: false,
};

function readChoice(): ConsentChoice | null {
  try {
    return parseConsentChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  const refresh = (forcedOpen: boolean) => {
    snapshot = {
      ready: true,
      hiddenPath: isUnlocalizedPath(window.location.pathname),
      choice: readChoice(),
      forcedOpen,
    };
    onChange();
  };
  const onStorage = () => refresh(false);
  const onReopen = () => refresh(true);
  window.addEventListener("storage", onStorage);
  window.addEventListener("stredan-consent-change", onStorage);
  window.addEventListener(CONSENT_OPEN_EVENT, onReopen);
  const timer = window.setTimeout(() => refresh(snapshot.forcedOpen), 0);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("stredan-consent-change", onStorage);
    window.removeEventListener(CONSENT_OPEN_EVENT, onReopen);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot(): BannerSnapshot {
  return {
    ready: false,
    hiddenPath: false,
    choice: null,
    forcedOpen: false,
  };
}

export function ConsentBanner({ locale }: { locale: Locale }) {
  const sk = locale === "sk";
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!stored.ready || stored.hiddenPath) return null;
  if (!stored.forcedOpen && stored.choice) return null;

  return (
    <div
      className="consent-banner"
      role="dialog"
      aria-labelledby="consent-banner-title"
      aria-describedby="consent-banner-copy"
    >
      <div className="consent-banner-inner">
        <div>
          <p id="consent-banner-title" className="consent-banner-title">
            {sk ? "Meranie a cookies" : "Measurement and cookies"}
          </p>
          <p id="consent-banner-copy" className="consent-banner-copy">
            {sk
              ? "Google Analytics a prípadné reklamné meranie sú pred voľbou vypnuté. Súhlas zapne meranie v tomto prehliadači. Voľbu si môžete neskôr zmeniť."
              : "Google Analytics and any ads measurement stay off until you choose. Accepting turns measurement on in this browser. You can change the choice later."}{" "}
            <Link href={localizedHref(locale, "/privacy")}>
              {sk ? "Súkromie" : "Privacy"}
            </Link>
          </p>
          {stored.choice && (
            <p className="consent-banner-status">
              {sk
                ? stored.choice === "granted"
                  ? "Teraz je meranie povolené."
                  : "Teraz je meranie vypnuté."
                : stored.choice === "granted"
                  ? "Measurement is currently allowed."
                  : "Measurement is currently off."}
            </p>
          )}
        </div>
        <div className="consent-banner-actions">
          <button
            type="button"
            className="agency-btn-secondary"
            onClick={() => applyConsentChoice("denied")}
          >
            {sk ? "Nesúhlasím" : "Reject"}
          </button>
          <button
            type="button"
            className="agency-btn-primary"
            onClick={() => applyConsentChoice("granted")}
          >
            {sk ? "Súhlasím" : "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
