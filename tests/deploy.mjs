// This script never attaches a domain or bootstraps a missing Worker.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";

const {
  GITHUB_SHA,
  GITHUB_REF,
  GITHUB_EVENT_NAME,
  GITHUB_REPOSITORY,
  GH_TOKEN,
  CLOUDFLARE_ACCOUNT_ID: account,
  CLOUDFLARE_API_TOKEN: token,
} = process.env;
assert.equal(GITHUB_EVENT_NAME, "push");
assert.equal(GITHUB_REF, "refs/heads/main");
assert.equal(GITHUB_REPOSITORY, "Takazudo/zfb-example-page-transition");
assert(account && token, "Operator setup required. See issue #4.");

const sites = ["overlay", "dialog", "content"];
const worker = (site) =>
  "zfb-example-page-transition" + (site === "content" ? "" : "-" + site);
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

for (const site of sites) {
  const name = worker(site);
  const config = JSON.parse(
    await readFile(
      "apps/" +
        site +
        "/.cloudflare/output/v1/workers/default/worker.config.json",
    ),
  );
  assert.deepEqual(config, {
    name,
    compatibilityDate: "2026-05-01",
    assets: { notFoundHandling: "404-page" },
    workersDev: false,
    previewUrls: false,
  });
  const response = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" +
      account +
      "/workers/scripts/" +
      name +
      "/settings",
    { headers: { Authorization: "Bearer " + token }, redirect: "error" },
  );
  assert(
    response.ok && (await response.json()).success,
    "Check existing Worker and permissions for " + name,
  );
}

for (const site of sites) {
  const current = await fetch(
    "https://api.github.com/repos/" + GITHUB_REPOSITORY + "/git/ref/heads/main",
    { headers: { Authorization: "Bearer " + GH_TOKEN }, redirect: "error" },
  );
  assert.equal(
    (await current.json()).object.sha,
    GITHUB_SHA,
    "Superseded main build",
  );
  const cwd = "apps/" + site;
  execFileSync("pnpm", ["exec", "cf", "deploy", "./dist"], {
    cwd,
    stdio: "inherit",
    env: { ...process.env, GH_TOKEN: "" },
  });
  const origin = "https://" + worker(site) + ".zudolab.dev/";
  const dir = cwd + "/dist";
  for (const path of await readdir(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!path.isFile()) continue;
    const file = path.parentPath + "/" + path.name;
    const relative = file.slice(dir.length + 1);
    const missing = relative === "404.html";
    const url =
      origin +
      (missing
        ? "missing-check-" + GITHUB_SHA + "/"
        : relative.replace(/(^|\/)index\.html$/, "$1"));
    const expected = digest(await readFile(file));
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(url, { redirect: "error", cache: "no-cache" });
      if (
        res.status === (missing ? 404 : 200) &&
        digest(new Uint8Array(await res.arrayBuffer())) === expected
      )
        break;
      assert(attempt < 6, "Response mismatch for " + url);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
    console.log(GITHUB_SHA, url, expected);
  }
}
