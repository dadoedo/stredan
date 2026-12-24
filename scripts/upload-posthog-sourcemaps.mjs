#!/usr/bin/env node
/**
 * Inject PostHog chunk IDs and upload browser source maps after `next build`.
 * Always deletes `.map` files afterwards so the runtime image never serves them.
 *
 * No-ops with a clear log when no CLI token is present, so local builds and
 * pull-request checks still succeed.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const token =
  process.env.POSTHOG_CLI_TOKEN ||
  process.env.HOG_PERSONAL_API_KEY ||
  process.env.POSTHOG_CLI_API_KEY ||
  process.env.POSTHOG_API_KEY ||
  "";

const host =
  process.env.POSTHOG_HOST ||
  process.env.HOG_HOST ||
  "https://eu.posthog.com";

const projectId =
  process.env.POSTHOG_ENV_ID ||
  process.env.HOG_PROJECT_ID ||
  process.env.POSTHOG_PROJECT_ID ||
  "255425";

const releaseVersion =
  process.env.POSTHOG_RELEASE_VERSION ||
  process.env.GITHUB_SHA ||
  process.env.GIT_SHA ||
  "";

function deleteMaps(dir) {
  if (!existsSync(dir)) return 0;
  let deleted = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) deleted += deleteMaps(path);
    else if (entry.name.endsWith(".map")) {
      unlinkSync(path);
      deleted += 1;
    }
  }
  return deleted;
}

function sourceMapDirs() {
  return [".next/static", ".next/standalone/.next/static"].filter((dir) =>
    existsSync(dir),
  );
}

if (!token) {
  console.log(
    "[posthog] POSTHOG_CLI_TOKEN is not set; skipping source map upload.",
  );
  const deleted = deleteMaps(".next");
  console.log(
    `[posthog] Deleted ${deleted} source map file(s) so they are not served.`,
  );
  process.exit(0);
}

const dirs = sourceMapDirs();
if (dirs.length === 0) {
  console.log(
    "[posthog] No .next/static directory found; skipping source map upload.",
  );
  process.exit(0);
}

const hogBin = join("node_modules", ".bin", "hog");
if (!existsSync(hogBin)) {
  console.error(
    "[posthog] hog CLI is not installed. Run npm ci so source maps can be uploaded.",
  );
  process.exit(1);
}

const env = {
  ...process.env,
  HOG_PERSONAL_API_KEY: token,
  HOG_PROJECT_ID: String(projectId),
  HOG_HOST: host,
};

const args = [
  "--host",
  host,
  "error-tracking",
  "process",
  ...dirs,
  "--delete-after",
  "--release-name",
  "stredan",
];
if (releaseVersion) {
  args.push("--release-version", releaseVersion);
}

console.log(
  `[posthog] Uploading source maps to ${host} project ${projectId} from ${dirs.join(", ")}`,
);

const result = spawnSync(hogBin, args, { stdio: "inherit", env });
const deleted = deleteMaps(".next");
console.log(
  `[posthog] Deleted ${deleted} leftover source map file(s) so they are not served.`,
);

if (result.status !== 0) {
  console.error("[posthog] Source map upload failed.");
  process.exit(result.status ?? 1);
}

console.log("[posthog] Source map upload finished.");
