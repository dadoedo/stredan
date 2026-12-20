import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  consentStateFor,
  googleTagIds,
  parseConsentChoice,
  sanitizeAdsLeadLabel,
  sanitizeGoogleTagId,
} from "./consent";

describe("consent helpers", () => {
  test("accepts only stored granted or denied choices", () => {
    assert.equal(parseConsentChoice("granted"), "granted");
    assert.equal(parseConsentChoice("denied"), "denied");
    assert.equal(parseConsentChoice("yes"), null);
    assert.equal(parseConsentChoice(null), null);
  });

  test("maps a choice onto Consent Mode v2 fields", () => {
    assert.deepEqual(consentStateFor("denied"), {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    assert.equal(consentStateFor("granted").ad_user_data, "granted");
  });

  test("keeps only well-formed Google tag ids and Ads labels", () => {
    assert.equal(sanitizeGoogleTagId("G-643S042Q9L", "G-"), "G-643S042Q9L");
    assert.equal(sanitizeGoogleTagId("AW-123456789", "AW-"), "AW-123456789");
    assert.equal(sanitizeGoogleTagId("G-<script>", "G-"), "");
    assert.equal(sanitizeAdsLeadLabel("AbC_12-x"), "AbC_12-x");
    assert.equal(sanitizeAdsLeadLabel("bad label"), "");
    assert.deepEqual(
      googleTagIds({ ga4Id: "G-643S042Q9L", adsId: "AW-9" }),
      { ga4Id: "G-643S042Q9L", adsId: "AW-9", loaderId: "G-643S042Q9L" },
    );
  });
});
