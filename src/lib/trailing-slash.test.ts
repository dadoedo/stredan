import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  shouldRedirectTrailingSlash,
  shouldSkipTrailingSlashRedirect,
  trailingSlashRedirectPathname,
  trailingSlashRedirectUrl,
} from "./trailing-slash";

describe("trailing slash redirects", () => {
  test("strips a trailing slash from public page paths", () => {
    assert.equal(trailingSlashRedirectPathname("/about/"), "/about");
    assert.equal(trailingSlashRedirectPathname("/en/"), "/en");
    assert.equal(trailingSlashRedirectPathname("/offers/ai-audit/"), "/offers/ai-audit");
    assert.equal(trailingSlashRedirectPathname("/projects/pozicto/"), "/projects/pozicto");
    assert.equal(
      trailingSlashRedirectPathname("/en/projects/pozicto/"),
      "/en/projects/pozicto",
    );
  });

  test("leaves the root path untouched", () => {
    assert.equal(trailingSlashRedirectPathname("/"), null);
    assert.equal(shouldRedirectTrailingSlash("GET", "/"), false);
  });

  test("leaves paths without a trailing slash untouched", () => {
    assert.equal(trailingSlashRedirectPathname("/about"), null);
    assert.equal(trailingSlashRedirectPathname("/en"), null);
    assert.equal(shouldRedirectTrailingSlash("GET", "/about"), false);
  });

  test("redirects GET and HEAD only", () => {
    assert.equal(shouldRedirectTrailingSlash("GET", "/about/"), true);
    assert.equal(shouldRedirectTrailingSlash("HEAD", "/about/"), true);
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      assert.equal(shouldRedirectTrailingSlash(method, "/about/"), false);
    }
  });

  test("skips PostHog ingest, API, admin, and Next internals", () => {
    for (const pathname of [
      "/ingest/",
      "/ingest/e/",
      "/ingest/static/array.js/",
      "/api/",
      "/api/lead/",
      "/api/cursor-profile/dadoeodo/",
      "/admin/",
      "/admin/leads/",
      "/_next/",
      "/_next/static/chunk.js/",
    ]) {
      assert.equal(shouldSkipTrailingSlashRedirect(pathname), true, pathname);
      assert.equal(trailingSlashRedirectPathname(pathname), null, pathname);
      assert.equal(shouldRedirectTrailingSlash("GET", pathname), false, pathname);
    }
  });

  test("does not skip public pages that only share a prefix substring", () => {
    assert.equal(shouldSkipTrailingSlashRedirect("/administration/"), false);
    assert.equal(trailingSlashRedirectPathname("/administration/"), "/administration");
  });

  test("builds a destination URL that keeps the query string", () => {
    const destination = trailingSlashRedirectUrl(
      "GET",
      new URL("https://stredan.sk/about/?utm_source=news&ref=1"),
    );
    assert.ok(destination);
    assert.equal(destination.pathname, "/about");
    assert.equal(destination.search, "?utm_source=news&ref=1");
    assert.equal(
      destination.href,
      "https://stredan.sk/about?utm_source=news&ref=1",
    );
  });
});
