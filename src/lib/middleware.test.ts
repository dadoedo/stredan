import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

function request(url: string, host: string, method = "GET") {
  return new NextRequest(url, { headers: { host }, method });
}

function locationPath(response: Response) {
  const location = response.headers.get("location");
  assert.ok(location, "expected a Location header");
  return new URL(location);
}

describe("cursor-profile noindex", () => {
  test("marks every cursor-profile host response as noindex", () => {
    for (const path of ["/", "/foo", "/v1/dadoeodo", "/api/cursor-profile/dadoeodo"]) {
      const response = middleware(
        request(`https://cursor-profile.stredan.sk${path}`, "cursor-profile.stredan.sk"),
      );
      assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    }
  });

  test("marks /cursor-profile and /en/cursor-profile as noindex", () => {
    for (const path of ["/cursor-profile", "/en/cursor-profile"]) {
      const response = middleware(request(`https://stredan.sk${path}`, "stredan.sk"));
      assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    }
  });

  test("leaves public marketing pages indexable", () => {
    const response = middleware(request("https://stredan.sk/", "stredan.sk"));
    assert.equal(response.headers.get("x-robots-tag"), null);
  });
});

describe("trailing slash redirects", () => {
  test("308s GET trailing-slash public pages to the canonical path", () => {
    for (const [from, to] of [
      ["/about/", "/about"],
      ["/en/", "/en"],
      ["/offers/ai-audit/", "/offers/ai-audit"],
      ["/projects/pozicto/", "/projects/pozicto"],
      ["/en/projects/pozicto/", "/en/projects/pozicto"],
    ] as const) {
      const response = middleware(request(`https://stredan.sk${from}`, "stredan.sk"));
      assert.equal(response.status, 308, from);
      const location = locationPath(response);
      assert.equal(location.pathname, to, from);
      assert.equal(location.href, `https://stredan.sk${to}`);
      assert.equal(location.search, "");
    }
  });

  test("preserves the query string on the 308", () => {
    const response = middleware(
      request("https://stredan.sk/about/?utm_source=news&ref=1", "stredan.sk"),
    );
    assert.equal(response.status, 308);
    const location = locationPath(response);
    assert.equal(location.pathname, "/about");
    assert.equal(location.search, "?utm_source=news&ref=1");
    assert.equal(location.href, "https://stredan.sk/about?utm_source=news&ref=1");
  });

  test("308s HEAD the same way as GET", () => {
    const response = middleware(
      request("https://stredan.sk/about/", "stredan.sk", "HEAD"),
    );
    assert.equal(response.status, 308);
    assert.equal(locationPath(response).pathname, "/about");
  });

  test("leaves the root path untouched", () => {
    const response = middleware(request("https://stredan.sk/", "stredan.sk"));
    assert.notEqual(response.status, 308);
    assert.equal(response.headers.get("location"), null);
  });

  test("leaves POST and other non-GET methods untouched", () => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const response = middleware(
        request("https://stredan.sk/about/", "stredan.sk", method),
      );
      assert.notEqual(response.status, 308, method);
      assert.equal(response.headers.get("location"), null, method);
    }
  });

  test("does not redirect /ingest/, /api/, /admin/, or /_next/", () => {
    for (const path of [
      "/ingest/",
      "/ingest/e/",
      "/api/",
      "/api/lead/",
      "/admin/",
      "/admin/leads/",
      "/_next/",
      "/_next/static/chunk.js/",
    ]) {
      const response = middleware(request(`https://stredan.sk${path}`, "stredan.sk"));
      assert.notEqual(response.status, 308, path);
      assert.equal(response.headers.get("location"), null, path);
    }
  });

  test("still rewrites cursor-profile hosts after trailing-slash handling", () => {
    const canonical = middleware(
      request("https://cursor-profile.stredan.sk/foo", "cursor-profile.stredan.sk"),
    );
    assert.equal(canonical.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.notEqual(canonical.status, 308);

    const ingest = middleware(
      request(
        "https://cursor-profile.stredan.sk/ingest/",
        "cursor-profile.stredan.sk",
      ),
    );
    assert.equal(ingest.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.notEqual(ingest.status, 308);

    const api = middleware(
      request(
        "https://cursor-profile.stredan.sk/api/cursor-profile/dadoeodo",
        "cursor-profile.stredan.sk",
      ),
    );
    assert.equal(api.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.notEqual(api.status, 308);
  });
});

