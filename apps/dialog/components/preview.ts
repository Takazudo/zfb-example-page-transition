import { navigate, syncHistoryEntry } from "@takazudo/zfb-runtime";

export function preview(signal: AbortSignal) {
  const modal = document.querySelector("dialog")!;
  if (!modal.showModal) return;
  const stage = modal.querySelector<HTMLElement>(".stage")!;
  const title = modal.querySelector("h2")!;
  const retry = modal.querySelector<HTMLButtonElement>(".retry")!;
  const status = modal.querySelector<HTMLElement>('[role="status"]')!;
  const choices = [
    ...modal.querySelectorAll<HTMLButtonElement>("[data-choice]"),
  ];
  const close = modal.querySelector<HTMLButtonElement>(".close")!;
  let opener: HTMLElement | null = null;
  let selected = "";
  let active: AbortController | undefined;

  async function display(choice: HTMLButtonElement) {
    active?.abort();
    const task = (active = new AbortController());
    selected = choice.dataset.choice!;
    title.textContent = choice.textContent;
    for (const button of choices)
      button.setAttribute("aria-pressed", String(button === choice));
    if (retry === document.activeElement) choice.focus();
    retry.hidden = true;
    stage.replaceChildren();
    stage.setAttribute("aria-busy", "true");
    status.textContent = "";
    const timer = setTimeout(() => {
      stage.classList.add("waiting");
      status.textContent = "Loading preview…";
    }, 120);
    const image = new Image();
    image.alt = choice.textContent + " symbol";
    task.signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        stage.classList.remove("waiting");
        image.removeAttribute("src");
      },
      { once: true },
    );
    image.src = new URL(
      choice.dataset.src!,
      document.querySelector<HTMLImageElement>(".brand img")!.src,
    ).href;
    try {
      await image.decode();
      if (!task.signal.aborted) {
        stage.append(image);
        status.textContent = image.alt;
      }
    } catch {
      if (!task.signal.aborted) {
        status.textContent = "Preview unavailable.";
        retry.hidden = false;
      }
    } finally {
      if (!task.signal.aborted) {
        clearTimeout(timer);
        stage.classList.remove("waiting");
        stage.removeAttribute("aria-busy");
      }
    }
  }

  function restore() {
    const id = location.hash.slice(1);
    const choice = choices.find((button) => button.dataset.choice === id);
    const tile =
      choice && document.querySelector<HTMLElement>('[data-pick="' + id + '"]');
    if (!choice || !tile) {
      active?.abort();
      selected = "";
      if (modal.open) {
        modal.close();
        if (opener?.isConnected) opener.focus({ preventScroll: true });
        opener = null;
      }
      return;
    }
    if (!modal.open) {
      opener = tile;
      modal.showModal();
      close.focus();
    }
    if (selected !== id) void display(choice);
  }
  function dismiss() {
    if (history.state?.fromGrid) history.back();
    else {
      syncHistoryEntry(location.pathname + location.search, { replace: true });
      restore();
    }
  }
  document.documentElement.dataset.viewer = "ready";
  document.addEventListener(
    "click",
    (event) => {
      if (
        !(event.target instanceof Element) ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>("a[data-pick]");
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.origin !== location.origin
      )
        return;
      event.preventDefault();
      // The hash fast path cancels an older pending page request. Further
      // choices use syncHistoryEntry to replace this single dialog entry.
      void navigate(link.href, { state: { fromGrid: true } }).then(restore);
    },
    { signal },
  );
  for (const choice of choices)
    choice.addEventListener(
      "click",
      () => {
        syncHistoryEntry("#" + choice.dataset.choice, {
          replace: true,
          state: { fromGrid: !!history.state?.fromGrid },
        });
        restore();
      },
      { signal },
    );
  retry.addEventListener(
    "click",
    () =>
      void display(choices.find((item) => item.dataset.choice === selected)!),
    { signal },
  );
  modal.addEventListener(
    "cancel",
    (event) => {
      event.preventDefault();
      dismiss();
    },
    { signal },
  );
  close.addEventListener("click", dismiss, { signal });
  window.addEventListener("popstate", restore, { signal });
  window.addEventListener("hashchange", restore, { signal });
  document.addEventListener("zfb:after-swap", restore, { signal });
  signal.addEventListener(
    "abort",
    () => {
      active?.abort();
      delete document.documentElement.dataset.viewer;
    },
    { once: true },
  );
  restore();
}
