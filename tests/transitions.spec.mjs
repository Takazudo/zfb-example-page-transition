import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";
import { siteURL } from "../playwright.config.mjs";

const routes = { content: "notes/", overlay: "ridge/", dialog: "guide/" };
const mark = ".brand img";
const island = "[data-zfb-island-mounted]";
const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const failures = [];
  errors.set(page, failures);
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") failures.push(msg.text());
  });
});
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]));

async function shot(page, info, name) {
  return page.screenshot({ path: info.outputPath(name + ".png") });
}
async function watch(page, site) {
  await page.goto(siteURL(site));
  await expect(page.locator(island)).toHaveCount(1);
  await page.evaluate(() => {
    const header = document.querySelector("header");
    const logo = header.querySelector("img");
    const navigation = document.querySelector("[data-zfb-island]");
    const start = document.querySelector("main");
    const trace = (window.trace = { swaps: 0, frames: [], pending: false });
    window.same = () =>
      [header, logo, navigation].every((node) => node.isConnected);
    const overlay = document.querySelector(".scrim");
    if (overlay)
      new MutationObserver(() => {
        if (!overlay.hidden) trace.pending = true;
      }).observe(overlay, { attributes: true });
    function observe() {
      const main = document.querySelector("main");
      trace.frames.push({
        previous: start === main,
        opacity: +getComputedStyle(main).opacity,
        visible: !!main.querySelector("h1")?.getBoundingClientRect().width,
        mark:
          window.same() &&
          logo.naturalWidth > 0 &&
          logo.getBoundingClientRect().width === 36,
        scrim: !!overlay && !overlay.hidden,
      });
      if (trace.swaps === 0) requestAnimationFrame(observe);
    }
    requestAnimationFrame(observe);
    document.addEventListener("zfb:before-swap", () => {
      trace.commit = !!overlay && !overlay.hidden;
    });
    document.addEventListener("zfb:after-swap", () => {
      trace.swaps++;
      const animation = document.querySelector("main").getAnimations()[0];
      if (animation && window.freeze) {
        animation.pause();
        animation.currentTime = 0;
      }
    });
  });
}
async function hold(page, pattern) {
  const started = Promise.withResolvers(),
    released = Promise.withResolvers();
  // Retain interception while other held requests are outstanding. Letting
  // the last times:1 handler expire can flush the next stalled request.
  let taken = false;
  await page.route(pattern, async (route) => {
    if (taken) return route.fallback();
    taken = true;
    started.resolve();
    await released.promise;
    await route.continue().catch(() => {}); // a superseded request may have been canceled
  });
  return { started: started.promise, release: released.resolve };
}
async function spinner(page, info, selector, pseudo = null) {
  const ring = page.locator(selector);
  await expect(ring).toBeVisible();
  const inspect = () =>
    ring.evaluate((node, pseudo) => {
      const s = getComputedStyle(node, pseudo);
      return [s.animationName, s.transform, s.clipPath];
    }, pseudo);
  const [name, first, clip] = await inspect();
  expect(name).toBe("turn");
  expect(clip).toContain("polygon");
  const firstPaint = await shot(page, info, "busy");
  await expect.poll(inspect).not.toEqual([name, first, clip]);
  const nextPaint = await shot(page, info, "busy-next");
  expect(firstPaint.equals(nextPaint)).toBeFalsy();
}
function orangePixels(bytes) {
  const { width, data, height } = PNG.sync.read(bytes);
  let count = 0;
  for (let y = 0; y < Math.min(80, height); y++)
    for (let x = 0; x < width; x++) {
      const n = (y * width + x) * 4;
      if (data[n] > 235 && data[n + 1] < 133 && data[n + 2] < 98) count++;
    }
  return count;
}
for (const [site, route] of Object.entries(routes)) {
  for (const width of [1440, 390])
    for (const colorScheme of ["light", "dark"]) {
      test(site + " " + width + " " + colorScheme, async ({ page }, info) => {
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 900,
        });
        await page.emulateMedia({ colorScheme });
        let marks = 0;
        page.on("request", (req) => {
          if (req.url().endsWith("/mark.svg")) marks++;
        });
        await watch(page, site);
        const base = await shot(page, info, "home");
        const reference = orangePixels(base);
        expect(reference).toBeGreaterThan(420);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        if (site === "dialog") {
          const sun = page.locator("[data-pick=sun]");
          await sun.press("Enter");
          await expect(page.locator("dialog img")).toBeVisible();
          await page.evaluate(() => {
            window.dialog = document.querySelector("dialog");
          });
          await shot(page, info, "selected");
          const request = await hold(page, "**/peak.svg");
          await page.locator("[data-choice=peak]").click();
          await request.started;
          await expect(page.locator("dialog img")).toHaveCount(0);
          await expect(page.locator(".stage.waiting")).toBeVisible();
          await spinner(page, info, ".stage", "::before");
          request.release();
          await expect(page.locator("dialog img")).toHaveAttribute(
            "alt",
            "Peak symbol",
          );
          expect(
            await page.evaluate(
              () => window.dialog === document.querySelector("dialog[open]"),
            ),
          ).toBeTruthy();
          await expect(page.locator("dialog img")).toHaveCSS("opacity", "1");
          await shot(page, info, "switched");
          await page.goBack();
          await expect(page.locator("dialog")).toBeHidden();
          await expect(sun).toBeFocused();
          await page.goForward();
          await expect(page.locator("dialog img")).toHaveAttribute(
            "alt",
            "Peak symbol",
          );
          await page.keyboard.press("Escape");
          await expect(page.locator("dialog")).toBeHidden();
          expect(await page.evaluate(() => trace.swaps)).toBe(0);
        }
        const request =
          site === "overlay" ? await hold(page, "**/ridge/") : null;
        await page.evaluate(() => (window.freeze = true));
        await page.locator("nav a").nth(1).press("Enter");
        if (request) {
          await request.started;
          await spinner(page, info, ".ring");
          await expect(page.locator(".scrim")).toHaveCSS("position", "fixed");
          request.release();
        }
        await page.waitForFunction(() => window.trace?.swaps === 1);
        await expect(page).toHaveURL(siteURL(site) + route);
        await expect(page.locator("main")).toBeFocused();
        expect(marks).toBe(1);
        const frame = await shot(page, info, "arrival");
        expect(orangePixels(frame)).toBe(reference);
        const motion = await page.evaluate(() => {
          const main = document.querySelector("main");
          const s = getComputedStyle(main);
          return {
            same: window.same(),
            opacity: +s.opacity,
            y: new DOMMatrix(s.transform).m42,
            duration: s.animationDuration,
            animation: s.animationName,
            count: document.getAnimations().map((a) => a.animationName),
            ...trace,
          };
        });
        expect(motion.same).toBeTruthy();
        expect(motion.commit).toBe(site === "overlay");
        expect(
          motion.frames.every((f) => f.mark && f.visible && f.opacity > 0),
        ).toBeTruthy();
        const first = motion.frames.findIndex((f) => f.scrim);
        if (request) {
          expect(first).toBeGreaterThanOrEqual(0);
          expect(
            motion.frames.slice(first).every((f) => f.previous === f.scrim),
          ).toBeTruthy();
          await expect(page.locator(".scrim")).toBeHidden();
        }
        expect(motion.count).toEqual(["enter"]);
        expect(motion.opacity).toBeCloseTo(0.2);
        expect(motion.y).toBeCloseTo(-12);
        expect(motion.duration).toBe("0.3s");
        await page.evaluate(
          () => (document.getAnimations()[0].currentTime = 150),
        );
        const mid = await shot(page, info, "middle");
        expect(mid.equals(frame)).toBeFalsy();
        await page.evaluate(() => document.getAnimations()[0].finish());
        await shot(page, info, "destination");
        const title = await page.title();
        await page.reload();
        await expect(page).toHaveTitle(title);
        const direct = await shot(page, info, "direct");
        expect(orangePixels(direct)).toBe(reference);
        await expect(page.locator("main")).toHaveCSS("animation-name", "none");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
      });
    }
}
for (const [site, route] of Object.entries(routes)) {
  test(site + " direct links without JavaScript", async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(siteURL(site));
    await page.locator("nav a").nth(1).click();
    await expect(page).toHaveURL(siteURL(site) + route);
    await expect(page.locator("h1")).toBeVisible();
    await page.locator(".brand").click();
    if (site === "dialog") {
      await page.locator("[data-pick=moon]").click();
      await expect(page.locator("#moon svg")).toBeVisible();
    }
    await page.close();
  });
  test(site + " reduced motion", async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await watch(page, site);
    if (site === "dialog") {
      await page.locator("[data-pick=sun]").click();
      await expect(page.locator("dialog img")).toHaveCSS(
        "animation-name",
        "none",
      );
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog")).toBeHidden();
    }
    await page
      .locator(site === "overlay" ? "[data-slow]" : "nav a:nth-child(2)")
      .click();
    if (site === "overlay") {
      await expect(page.locator(".ring")).toBeVisible();
      await expect(page.locator(".ring")).toHaveCSS("animation-name", "none");
      await shot(page, info, "static");
    }
    await page.waitForFunction(() => window.trace?.swaps === 1);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
  test(site + " without native View Transitions", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(document, "startViewTransition", {
        value: undefined,
      }),
    );
    await watch(page, site);
    await page.locator("nav a").nth(1).click();
    await page.waitForFunction(() => window.trace?.swaps === 1);
    await expect(page.locator("main")).toHaveCSS("animation-name", "none");
    expect(await page.evaluate(() => window.same())).toBeTruthy();
  });
}
test("anchors, footer keyboard navigation and history scroll", async ({
  page,
}) => {
  await watch(page, "content");
  await page.locator("main a.button").click();
  await page.waitForFunction(() => trace.swaps === 1);
  const main = page.locator("main");
  await page.locator('a[href="#motion"]').click();
  await expect(page).toHaveURL(/notes\/#motion$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
  await page.locator('a[href="#"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => trace.swaps)).toBe(1);
  await main.locator(".button").scrollIntoViewIfNeeded();
  const bottom = await page.evaluate(() => scrollY);
  await main.locator(".button").press("Enter");
  await page.waitForFunction(() => trace.swaps === 2);
  await expect(main).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await page.waitForFunction(() => trace.swaps === 3);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(bottom);
  await page.goForward();
  await page.waitForFunction(() => trace.swaps === 4);
  await expect(page).toHaveTitle("Page transitions · Waymark");
});
test("cross-page anchor and no feedback on fast responses", async ({
  page,
}) => {
  await watch(page, "overlay");
  await page.locator('a[href="/lake/"]').first().click();
  await page.waitForFunction(() => trace.swaps === 1);
  expect(await page.evaluate(() => trace.pending)).toBeFalsy();
  await page.locator("a[href$='#descent']").click();
  await expect(page.locator("#descent")).toBeFocused();
  await expect(page.locator("#descent")).toBeInViewport();
});
test("superseded loader cannot settle its successor, including Back", async ({
  page,
}) => {
  await watch(page, "overlay");
  const old = await hold(page, "**/ridge/");
  await page.locator("main .button").click();
  await old.started;
  await expect(page.locator(".scrim")).toBeVisible();
  const recent = await hold(page, "**/lake/");
  await page.locator(".tile").click();
  await recent.started;
  old.release();
  await expect(page.locator(".scrim")).toBeVisible();
  recent.release();
  await expect(page).toHaveTitle("Down to the lake · Waymark");
  await expect(page.locator(".scrim")).toBeHidden();
  const late = await hold(page, /\/ridge\//);
  await page.locator("nav a").nth(1).click();
  await late.started;
  await expect(page.locator(".scrim")).toBeVisible();
  await page.goBack();
  late.release();
  await expect(page).toHaveTitle("Trail journal · Waymark");
  await expect(page.locator(".scrim")).toBeHidden();
  expect(await page.evaluate(() => window.same())).toBeTruthy();
});
test("unusable response delegates once to a document", async ({ page }) => {
  await watch(page, "overlay");
  let hits = [];
  await page.route("**/ridge/", async (route) => {
    hits.push(route.request().resourceType());
    if (hits.length === 1)
      await route.fulfill({ contentType: "text/plain", body: "invalid" });
    else await route.continue();
  });
  await page.locator("main .button").click();
  await expect(page).toHaveTitle("Along the ridge · Waymark");
  await expect(page.locator(".scrim")).toBeHidden();
  expect(hits).toEqual(["fetch", "document"]);
});
test("forced colors preserve the gap", async ({ page }, info) => {
  await page.emulateMedia({ forcedColors: "active" });
  await watch(page, "overlay");
  const request = await hold(page, "**/ridge/");
  await page.locator(".button").click();
  await request.started;
  await spinner(page, info, ".ring");
  const colors = await page.evaluate(() => [
    matchMedia("(forced-colors: active)").matches,
    getComputedStyle(document.querySelector(".ring")).color,
    getComputedStyle(document.querySelector(".scrim")).backgroundColor,
  ]);
  expect(colors[0]).toBeTruthy();
  expect(colors[1]).not.toBe(colors[2]);
  request.release();
  await expect(page.locator(".scrim")).toBeHidden();
});
test("direct dialog, preview rejection, retry and supersession", async ({
  page,
}, info) => {
  await page.goto(siteURL("dialog") + "#pine");
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Pine symbol",
  );
  await page.reload();
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Pine symbol",
  );
  await expect(page.locator("dialog img")).toHaveCSS("opacity", "1");
  const bounds = await page.locator("dialog").boundingBox();
  await shot(page, info, "settled");
  await page.route(
    "**/moon.svg",
    (r) => r.fulfill({ contentType: "image/svg+xml", body: "<svg/>" }),
    { times: 1 },
  );
  await page.locator("[data-choice=moon]").click();
  await expect(page.locator(".retry")).toBeVisible();
  expect(await page.locator("dialog").boundingBox()).toEqual(bounds);
  await shot(page, info, "failed");
  await page.locator(".retry").click();
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Moon symbol",
  );
  const held = await hold(page, "**/sun.svg");
  await page.locator("[data-choice=sun]").click();
  await held.started;
  await page.locator("[data-choice=peak]").click();
  held.release();
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Peak symbol",
  );
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(siteURL("dialog"));
  await expect(page.locator("[data-pick=pine]")).toBeFocused();
  await page.locator("nav a").nth(1).click();
  await page.locator("main a.button").click();
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Moon symbol",
  );
});
test("external, download, modifier, other target and native form opt-out", async ({
  page,
}) => {
  await watch(page, "dialog");
  const prevented = await page.evaluate(() => {
    const events = [];
    function probe(event) {
      window.addEventListener(
        event.type,
        (e) => {
          events.push(e.defaultPrevented);
          e.preventDefault();
        },
        { once: true },
      );
      return event;
    }
    for (const props of [
      { href: "https://example.org/" },
      { download: "icon.svg" },
      { target: "_blank" },
      { ctrlKey: true },
      { metaKey: true },
    ]) {
      const a = document.querySelector("[data-pick]").cloneNode(true);
      Object.assign(a, props);
      document.body.append(a);
      a.dispatchEvent(
        probe(
          new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            ...props,
          }),
        ),
      );
      a.remove();
    }
    const form = document.createElement("form");
    form.dataset.zfbReload = "";
    document.body.append(form);
    form.dispatchEvent(
      probe(new SubmitEvent("submit", { bubbles: true, cancelable: true })),
    );
    return events;
  });
  expect(prevented).toEqual([false, false, false, false, false, false]);
});
test("opening a symbol supersedes a slow guide", async ({ page }) => {
  await watch(page, "dialog");
  const guide = await hold(page, "**/guide/");
  await page.locator("nav a").nth(1).click();
  await guide.started;
  const canceled = page.waitForEvent("requestfailed", (request) =>
    request.url().endsWith("/guide/"),
  );
  await page.locator("[data-pick=moon]").click();
  await canceled;
  guide.release();
  await expect(page.locator("dialog img")).toHaveAttribute(
    "alt",
    "Moon symbol",
  );
  expect(await page.evaluate(() => trace.swaps)).toBe(0);
  await expect(page).toHaveURL(siteURL("dialog") + "#moon");
});
