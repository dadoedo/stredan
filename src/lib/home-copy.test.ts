import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { engagementModels } from "./engagement-models";
import { homeCopy } from "./home-copy";
import { PUBLIC_OFFERS } from "./public-offers";

const banned = [
  /ušetr/i,
  /týždeň/i,
  /990/,
  /12\s*000/,
  /4\s*[–-]\s*6/,
  /14 dní/i,
  /14 days/i,
  /zadarmo/i,
  /\bfree\b/i,
  /objednať/i,
  /desaťtisíc/i,
  /tens of thousands/i,
  /43k/i,
  /20\+/,
  /guaranteed/i,
  /zaruč/i,
  /save a week/i,
  /chatgpt/i,
  /\bRAG\b/,
  /\bMCP\b/,
  /kontinuáln/i,
  /monthly capacity/i,
];

describe("public marketing copy", () => {
  test("does not carry unapproved claims", () => {
    const blob = JSON.stringify({ homeCopy, PUBLIC_OFFERS, engagementModels });
    for (const pattern of banned) {
      assert.equal(pattern.test(blob), false, pattern.source);
    }
  });

  test("keeps the signature as an entry format, in its exact wording", () => {
    assert.equal(homeCopy.sk.entryTitle, "Jeden AI agent. Jeden proces.");
    assert.equal(homeCopy.en.entryTitle, "One AI agent. One process.");
    for (const locale of ["sk", "en"] as const) {
      const t = homeCopy[locale];
      assert.ok(t.headline[0].includes(t.headlineMark));
      assert.ok(t.mobileTitle[0].includes(t.mobileMark));
      assert.equal(t.services.length, 3);
    }
  });

  test("uses one intro-call label and a truthful review label", () => {
    assert.equal(
      homeCopy.sk.cta,
      "Vybrať termín hovoru s Dávidom",
    );
    for (const offer of PUBLIC_OFFERS) {
      if (offer.ctaKind === "booking") {
        assert.equal(offer.cta.sk, homeCopy.sk.cta);
        assert.equal(offer.cta.en, homeCopy.en.cta);
      }
    }
    assert.deepEqual(homeCopy.sk.mobileTitle, ["AI v prevádzke.", "Nie v prezentácii."]);
    assert.deepEqual(homeCopy.en.mobileTitle, ["AI in production.", "Not in a slide deck."]);
    assert.equal(homeCopy.sk.founderName, "Dávid Stredánsky");
    assert.equal(homeCopy.sk.founderRole, "zakladateľ Stredan");
    assert.equal(homeCopy.en.founderRole, "Founder of Stredan");
    assert.equal(
      PUBLIC_OFFERS.find((offer) => offer.slug === "ai-audit")?.cta.sk,
      "Napísať ohľadom rozboru",
    );
    assert.equal(
      PUBLIC_OFFERS.find((offer) => offer.slug === "ai-audit")?.ctaKind,
      "email",
    );
  });
});
