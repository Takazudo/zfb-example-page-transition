import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve, extname } from "node:path";
import { once } from "node:events";
import { chromium, webkit, expect } from "@playwright/test";

const base = "/demo/nested/";
const types = {
  ".css": "text/css",
  ".html": "text/html",
  ".svg": "image/svg+xml",
  ".js": "text/javascript",
};
async function verify(cwd) {
  const dist = join(cwd, "dist");
  const { routes } = JSON.parse(
    await readFile(join(dist, "__zfb/routes.json")),
  );
  assert(routes.length >= 3 && routes.every((r) => r.prerender));
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname;
    try {
      assert(path.startsWith(base), path);
      const file = join(
        dist,
        path.slice(base.length) + (path.endsWith("/") ? "index.html" : ""),
      );
      const bytes = await readFile(file);
      res.writeHead(200, {
        "content-type": types[extname(file)] ?? "application/octet-stream",
      });
      res.end(bytes);
    } catch {
      res.writeHead(404, { "content-type": "text/html" });
      res.end(await readFile(join(dist, "404.html")));
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const root = "http://127.0.0.1:" + server.address().port + base;
  try {
    for (const engine of [chromium, webkit]) {
      const browser = await engine.launch(
        engine === webkit ? { executablePath: process.env.WEBKIT_PATH } : {},
      );
      try {
        const page = await browser.newPage();
        const failures = [];
        let requests = 0;
        page.on("request", (r) => {
          if (r.url().endsWith("/mark.svg")) requests++;
        });
        page.on("response", (r) => {
          if (r.status() >= 400) failures.push(r.url());
        });
        page.on("pageerror", (e) => failures.push(e.message));
        await page.goto(root);
        await page.waitForSelector("[data-zfb-island-mounted]", {
          state: "attached",
        });
        await page.evaluate(() => {
          window.logo = document.querySelector(".brand img");
        });
        await page.locator("nav a").nth(1).click();
        await expect(page.locator("main")).toBeFocused();
        await page.locator(".brand").click();
        await expect(page.locator("main")).toBeFocused();
        await expect(page).toHaveURL(root);
        assert(
          await page.evaluate(
            () =>
              window.logo === document.querySelector(".brand img") &&
              window.logo.naturalWidth > 0,
          ),
        );
        assert.equal(requests, 1);
        if (await page.locator("[data-pick]").count()) {
          await page.locator("[data-pick=sun]").click();
          await expect(page.locator("dialog img")).toBeVisible();
        }
        assert.deepEqual(failures, []);
        for (const route of routes) {
          const url = root + route.output.replace(/index.html$/, "");
          const res = await page.goto(url);
          assert.equal(res.status(), 200);
          const paths = await page
            .locator("a[href],script[src],img[src],link[rel=stylesheet]")
            .evaluateAll((nodes) => nodes.map((n) => n.href || n.src));
          for (const path of paths) {
            if (!path.startsWith("http://")) continue;
            assert(path.startsWith(root), path);
            const response = await page.request.get(path);
            assert.equal(response.status(), 200, path);
          }
        }
        assert.deepEqual(failures, []);
        assert.equal((await page.goto(root + "no-such-page/")).status(), 404);
        await expect(page.locator("h1")).toHaveText("Off the map.");
        console.log(
          engine.name(),
          "verified",
          routes.length,
          "routes at",
          root,
        );
      } finally {
        await browser.close();
      }
    }
  } finally {
    server.close();
  }
}

for (const site of ["content", "overlay", "dialog"]) {
  const temp = await mkdtemp(join(tmpdir(), "waymark-"));
  const cwd = join(temp, "consumer");
  const run = (...args) =>
    execFileSync("pnpm", args, { cwd, stdio: "inherit" });
  try {
    await mkdir(cwd);
    execFileSync("pnpm", ["pack", "--pack-destination", temp], {
      cwd: resolve("apps", site),
      stdio: "inherit",
    });
    execFileSync(
      "tar",
      [
        "-xzf",
        join(temp, "transition-" + site + "-0.0.0.tgz"),
        "--strip-components=1",
      ],
      { cwd },
    );
    run("install", "--lockfile-only");
    run("install", "--frozen-lockfile");
    run("check");
    run("build");
    const config = join(cwd, "zfb.config.json");
    await writeFile(
      config,
      JSON.stringify({ ...JSON.parse(await readFile(config)), base }),
    );
    await rm(join(cwd, "dist"), { recursive: true });
    run("build");
    await verify(cwd);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
