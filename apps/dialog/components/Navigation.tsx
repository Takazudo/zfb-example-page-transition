"use client";
import { preview } from "./preview";
import { getScope } from "@takazudo/zfb/zudo-react";
import { isTransitionBeforeSwapEvent } from "@takazudo/zfb-runtime";

export default function Navigation() {
  getScope().onActivate(() => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    // Resolve before history changes the document base. Never detach this image.
    const mark = document.querySelector<HTMLImageElement>(".brand img")!;
    if (mark.getAttribute("src") !== mark.src) mark.src = mark.src;
    document.addEventListener(
      "zfb:before-swap",
      (event) => {
        if (!isTransitionBeforeSwapEvent(event)) return;
        event.viewTransition.skipTransition();
        const incoming = event.newDocument.querySelector("main");
        if (!incoming) return; // Let ZFB handle an unfamiliar shell.
        // This site has identical assets and chrome on every route.
        event.swap = () => {
          document.title = event.newDocument.title;
          if (typeof document.startViewTransition === "function")
            incoming.classList.add("arrive");
          document.querySelector("main")!.replaceWith(incoming);
        };
      },
      { signal },
    );
    document.addEventListener(
      "zfb:after-swap",
      () => {
        const target =
          document.getElementById(location.hash.slice(1)) ??
          document.querySelector("main")!;
        target.focus({ preventScroll: true });
      },
      { signal },
    );
    preview(signal);
    return () => lifetime.abort();
  });
  return (
    <dialog aria-labelledby="label">
      <div class="row">
        <h2 id="label">Symbol</h2>
        <button type="button" class="close">
          Close
        </button>
      </div>
      <div class="stage"></div>
      <div class="row feedback">
        <div role="status"></div>
        <button type="button" class="retry" hidden>
          Retry
        </button>
      </div>
      <div class="row">
        {["Sun", "Peak", "Pine", "Moon"].map((name) => (
          <button
            type="button"
            data-choice={name.toLowerCase()}
            data-src={name.toLowerCase() + ".svg"}
          >
            {name}
          </button>
        ))}
      </div>
    </dialog>
  );
}
