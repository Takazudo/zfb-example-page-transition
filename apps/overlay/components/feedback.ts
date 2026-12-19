import { isTransitionBeforePreparationEvent } from "@takazudo/zfb-runtime";

export function feedback(signal: AbortSignal) {
  const scrim = document.querySelector<HTMLElement>(".scrim")!;
  const status = scrim.querySelector("span")!;
  let owner: AbortSignal | undefined;
  let timer: number;

  function finish() {
    clearTimeout(timer);
    owner = undefined;
    scrim.hidden = true;
    status.textContent = "";
  }
  document.addEventListener(
    "zfb:before-preparation",
    (event) => {
      if (!isTransitionBeforePreparationEvent(event)) return;
      finish();
      owner = event.signal;
      timer = window.setTimeout(() => {
        scrim.hidden = false;
        status.textContent = "Loading entry…";
      }, 120);
      event.signal.addEventListener(
        "abort",
        () => {
          if (event.signal === owner) finish();
        },
        { once: true },
      );

      // Demo link only. Keep the router's fetch, cancellation and error fallback.
      if (event.sourceElement?.hasAttribute("data-slow")) {
        const load = event.loader;
        event.loader = async () => {
          await new Promise<void>((resolve) => {
            const delay = setTimeout(resolve, 1500);
            event.signal.addEventListener(
              "abort",
              () => {
                clearTimeout(delay);
                resolve();
              },
              { once: true },
            );
          });
          if (!event.signal.aborted) await load();
        };
      }
    },
    { signal },
  );
  // In ZFB 10 supersession aborts synchronously, before the next preparation.
  for (const name of ["zfb:after-swap", "zfb:navigation-aborted"])
    document.addEventListener(name, finish, { signal });
  window.addEventListener("pagehide", finish, { signal });
  signal.addEventListener("abort", finish, { once: true });
}
