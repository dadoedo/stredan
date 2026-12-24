import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

function request(url: string, host: string) {
  return new NextRequest(url, { headers: { host } });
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
