import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { withNoTransformCacheControl } from "./cache-control";

describe("withNoTransformCacheControl", () => {
  test("adds no-transform to the default Next.js document policy", () => {
    assert.equal(
      withNoTransformCacheControl(),
      "private, no-cache, no-store, max-age=0, must-revalidate, no-transform",
    );
  });

  test("does not duplicate no-transform", () => {
    assert.equal(
      withNoTransformCacheControl("private, no-transform"),
      "private, no-transform",
    );
  });
});
