import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  attributionFromLocation,
  mergeFirstTouch,
  parseAttribution,
  sanitizeLandingPath,
} from "./attribution";

describe("attribution capture", () => {
  test("reads UTM, click ids, landing path, and referrer from the first URL", () => {
    const captured = attributionFromLocation({
      search:
        "?utm_source=google&utm_medium=cpc&utm_campaign=jar&utm_term=agent&utm_content=hero&gclid=abc&fbclid=fb&msclkid=ms",
      pathname: "/en/offers/ai-audit",
      referrer: "https://www.google.com/",
    });
    assert.equal(captured.utm_source, "google");
    assert.equal(captured.utm_term, "agent");
    assert.equal(captured.utm_content, "hero");
    assert.equal(captured.gclid, "abc");
    assert.equal(captured.fbclid, "fb");
    assert.equal(captured.msclkid, "ms");
    assert.equal(
      captured.landingPath,
      "/en/offers/ai-audit?utm_source=google&utm_medium=cpc&utm_campaign=jar&utm_term=agent&utm_content=hero&gclid=abc&fbclid=fb&msclkid=ms",
    );
    assert.equal(captured.referrer, "https://www.google.com/");
  });

  test("keeps first-touch values and does not replace them with empty later values", () => {
    const first = attributionFromLocation({
      search: "?utm_source=newsletter&gclid=click-1",
      pathname: "/",
      referrer: "https://mail.example/",
    });
    const later = attributionFromLocation({
      search: "",
      pathname: "/about",
      referrer: "https://www.stredan.sk/",
    });
    const merged = mergeFirstTouch(first, later);
    assert.equal(merged.utm_source, "newsletter");
    assert.equal(merged.gclid, "click-1");
    assert.equal(merged.landingPath, "/?utm_source=newsletter&gclid=click-1");
    assert.equal(merged.referrer, "https://mail.example/");
  });

  test("fills an empty stored field when a later URL actually has a value", () => {
    const first = attributionFromLocation({
      search: "",
      pathname: "/",
      referrer: "",
    });
    const later = attributionFromLocation({
      search: "?utm_campaign=jar",
      pathname: "/offers/ai-audit",
      referrer: "https://www.stredan.sk/",
    });
    const merged = mergeFirstTouch(first, later);
    assert.equal(merged.utm_campaign, "jar");
    assert.equal(merged.landingPath, "/");
    assert.equal(merged.referrer, null);
  });

  test("rejects unsafe landing paths and overlong click ids", () => {
    assert.equal(sanitizeLandingPath("https://evil.test"), null);
    assert.equal(sanitizeLandingPath("//evil.test"), null);
    const parsed = parseAttribution({
      gclid: "x".repeat(250),
      landingPath: "/ok",
    });
    assert.equal(parsed.gclid?.length, 200);
    assert.equal(parsed.landingPath, "/ok");
  });
});
