import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  localeFromPathname,
  localePath,
  localizedHref,
  stripLocalePrefix,
  switchLocalePath,
} from "./i18n-path";

describe("locale paths", () => {
  test("Slovak stays on the root path", () => {
    assert.equal(localePath("sk", "/"), "/");
    assert.equal(localePath("sk", "/about"), "/about");
    assert.equal(localePath("sk", "/offers/pilot-agent"), "/offers/pilot-agent");
  });

  test("English uses the /en prefix", () => {
    assert.equal(localePath("en", "/"), "/en");
    assert.equal(localePath("en", "/about"), "/en/about");
    assert.equal(
      localePath("en", "/careers/cmo"),
      "/en/careers/cmo",
    );
  });

  test("admin and API paths stay unprefixed", () => {
    assert.equal(localePath("en", "/admin"), "/admin");
    assert.equal(localePath("en", "/api/health"), "/api/health");
  });

  test("reads locale from the public pathname", () => {
    assert.equal(localeFromPathname("/"), "sk");
    assert.equal(localeFromPathname("/about"), "sk");
    assert.equal(localeFromPathname("/en"), "en");
    assert.equal(localeFromPathname("/en/about"), "en");
  });

  test("strips the English prefix", () => {
    assert.equal(stripLocalePrefix("/en"), "/");
    assert.equal(stripLocalePrefix("/en/"), "/");
    assert.equal(stripLocalePrefix("/en/privacy"), "/privacy");
    assert.equal(stripLocalePrefix("/privacy"), "/privacy");
  });

  test("keeps hashes and query strings on localized hrefs", () => {
    assert.equal(localizedHref("en", "/#ponuka"), "/en#ponuka");
    assert.equal(localizedHref("sk", "/#ponuka"), "/#ponuka");
    assert.equal(localizedHref("en", "/offers/ai-audit"), "/en/offers/ai-audit");
    assert.equal(localizedHref("en", "mailto:david@stredan.sk"), "mailto:david@stredan.sk");
  });

  test("switches between matching SK and EN URLs", () => {
    assert.equal(switchLocalePath("/about", "en"), "/en/about");
    assert.equal(switchLocalePath("/en/about", "sk"), "/about");
    assert.equal(switchLocalePath("/en", "sk"), "/");
    assert.equal(switchLocalePath("/", "en"), "/en");
    assert.equal(switchLocalePath("/en/careers/cmo", "sk", "#osobne-udaje"), "/careers/cmo#osobne-udaje");
  });
});
