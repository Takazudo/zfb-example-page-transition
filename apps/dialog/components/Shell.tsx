import { Island } from "@takazudo/zfb";
import type { Child } from "@takazudo/zfb/zudo-react";
import { ClientRouter } from "@takazudo/zfb-runtime";
import Navigation from "./Navigation";

export default function Shell({
  title,
  children,
}: {
  title: string;
  children: Child;
}) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:," />
        <title>{title + " · Waymark"}</title>
        <ClientRouter fallback="swap" />
      </head>
      <body>
        <header>
          <nav aria-label="Site">
            <a class="brand" href="/">
              <img src="/mark.svg" alt="" width="36" height="36" />
              Waymark
            </a>
            <a href="/guide/">Guide</a>
            <a
              class="source"
              href="https://github.com/Takazudo/zfb-example-page-transition/tree/main/apps/dialog"
            >
              Source <span class="external" aria-hidden="true" />
            </a>
          </nav>
        </header>
        <main tabindex={-1}>
          <small>03 / 03 &nbsp; · &nbsp; Glyph library</small>
          {children}
        </main>
        <Island persist="navigation">
          <Navigation />
        </Island>
      </body>
    </html>
  );
}
