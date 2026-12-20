import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  founderJsonLd,
  llmsTxt,
  offerJsonLd,
  organizationJsonLd,
} from "./json-ld";

describe("structured data", () => {
  test("organization uses verified company facts", () => {
    const data = organizationJsonLd();
    assert.equal(data.name, "Stredan s. r. o.");
    assert.equal(data.email, "david@stredan.sk");
    assert.equal(data.identifier.value, "57168504");
    assert.equal(data.url, "https://stredan.sk");
    assert.equal("aggregateRating" in data, false);
  });

  test("founder JSON-LD stays on the locale URL", () => {
    assert.equal(founderJsonLd("sk").url, "https://stredan.sk/about");
    assert.equal(founderJsonLd("en").url, "https://stredan.sk/en/about");
    assert.equal(founderJsonLd("sk").name, "Dávid Stredánsky");
  });

  test("offer JSON-LD has Service and BreadcrumbList without prices", () => {
    const data = offerJsonLd("pilot-agent", "en");
    assert.ok(data);
    const types = data["@graph"].map((node) => node["@type"]);
    assert.deepEqual(types, ["Service", "BreadcrumbList"]);
    const blob = JSON.stringify(data);
    assert.equal(blob.includes('"offers"'), false);
    assert.equal(blob.includes('"price"'), false);
    assert.equal(blob.includes("aggregateRating"), false);
    assert.match(blob, /https:\/\/stredan.sk\/en\/offers\/pilot-agent/);
  });

  test("llms.txt lists public offers and contact without invented prices", () => {
    const text = llmsTxt();
    assert.match(text, /Stredan s\. r\. o\./);
    assert.match(text, /david@stredan\.sk/);
    assert.match(text, /https:\/\/stredan\.sk\/en/);
    assert.match(text, /\/offers\/pilot-agent/);
    assert.match(text, /\/offers\/ai-audit/);
    assert.equal(/€|EUR|990|price list/i.test(text), false);
  });
});
