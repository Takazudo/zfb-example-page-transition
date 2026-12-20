# Give a slow request visible feedback

Use mise with Node.js 26.13.1, pnpm 12.26.0 and the pinned ZFB 10.0.1 packages.
From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm --dir apps/overlay check
pnpm --dir apps/overlay build
pnpm --dir apps/overlay preview
```

Open the printed address. For an independent copy, unpack the result of
`pnpm --dir apps/overlay pack` outside the workspace, enter `package/` and run
`pnpm install && pnpm check && pnpm build && pnpm preview`.

Use the normal `/ridge/` link, then choose “Simulate 1.5 s delay” on `/`.
While waiting, select `/lake/`. The latest navigation wins. The dark scrim
does not block other links. It appears after 120 ms and stays until
`zfb:after-swap`. The owner's abort signal, terminal abort event and pagehide
also clear it. The gap is a clip path and the moving ring is decorative.

Take `components/feedback.ts`, the status markup and activation in
`components/Navigation.tsx`, `styles/feedback.css` and the scrim rules in
`styles/global.css`. Drop the labeled demo link and its data-slow branch for
production. Normal requests use the router's own loader and GET fallback.

## Adapt the shell

The same `ClientRouter` and `Island persist="navigation"` appear on every
route. The Island installs listeners once and ties their lifetime to its
activation cleanup. This narrow swap replaces only main and title. It assumes
identical language, head assets, scripts, chrome and persistent Island props.
Keep the normal ZFB swap when these vary or handle every varying field.
Native snapshots are skipped. Incoming CSS runs only with native support
and no reduced-motion preference. The fallback swaps immediately.
Use `data-zfb-reload` on ordinary forms that should submit natively.
