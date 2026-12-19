import { defineConfig } from "@playwright/test";

export const sites = ["content", "overlay", "dialog"];
export const siteURL = (site) =>
  process.env.LIVE
    ? "https://zfb-example-page-transition" +
      (site === "content" ? "" : "-" + site) +
      ".zudolab.dev/"
    : "http://localhost:" + (4101 + sites.indexOf(site)) + "/";

export default defineConfig({
  testDir: "tests",
  workers: 2,
  retries: 0,
  reporter: "list",
  webServer: process.env.LIVE
    ? undefined
    : sites.map((site) => ({
        command:
          "pnpm --dir apps/" +
          site +
          " preview --port " +
          new URL(siteURL(site)).port,
        url: siteURL(site),
      })),
  projects: ["chromium", "webkit"].map((browserName) => ({
    name: browserName,
    use: {
      browserName,
      launchOptions:
        browserName === "webkit"
          ? { executablePath: process.env.WEBKIT_PATH }
          : {},
    },
  })),
});
