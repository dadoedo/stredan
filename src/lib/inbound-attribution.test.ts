import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  inboundAttributionSummary,
  presentInboundAttribution,
} from "./inbound-attribution";

describe("inbound attribution display", () => {
  test("lists only fields that are present", () => {
    const row = {
      utmSource: "google",
      utmMedium: "cpc",
      utmCampaign: null,
      utmTerm: null,
      utmContent: null,
      gclid: "abc",
      fbclid: null,
      msclkid: null,
      landingPath: "/?utm_source=google",
      referrer: null,
    };
    assert.deepEqual(presentInboundAttribution(row), [
      { label: "utm_source", value: "google" },
      { label: "utm_medium", value: "cpc" },
      { label: "gclid", value: "abc" },
      { label: "landingPath", value: "/?utm_source=google" },
    ]);
    assert.equal(inboundAttributionSummary(row), "google / cpc / gclid");
  });
});
