import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "zfb-example-page-transition-overlay",
    compatibilityDate: "2026-05-01",
    workersDev: false,
    previewUrls: false,
    assets: { notFoundHandling: "404-page" },
    // Custom domains belong to the operator.
  },
});
