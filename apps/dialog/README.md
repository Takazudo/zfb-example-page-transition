# Keep one dialog and replace the preview

Use mise with Node.js 26.13.1, pnpm 12.26.0 and the pinned ZFB 10.0.1 packages.
From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm --dir apps/dialog check
pnpm --dir apps/dialog build
pnpm --dir apps/dialog preview
```

Open the printed address. For an independent copy, unpack the result of
`pnpm --dir apps/dialog pack` outside the workspace, enter `package/` and run
`pnpm install && pnpm check && pnpm build && pnpm preview`.

Open `/#sun`, try another symbol and press Escape. A direct link closes to
the grid. From a tile, opening uses the same-page `navigate` hash fast path
to cancel any pending route and push one entry. Choices replace it with
`syncHistoryEntry`. Back closes to the opener and Forward reopens the last
selection. Close and Escape share this policy. `/guide/` is a real page.

Take `components/Gallery.tsx`, `components/preview.ts`, the dialog markup
and activation in `components/Navigation.tsx`, `public/*.svg` and the
gallery/dialog rules in `styles/global.css`. Keep tile ids, choice names and
filenames aligned. The images live beside the brand asset. A new choice clears
the old image immediately and aborts stale work. Only the active decoded image
may enter the stage. The polite status and Retry stay inside the dialog.
Without scripting, the same fragment reveals its server-rendered section.

## Adapt the shell

The same `ClientRouter` and `Island persist="navigation"` appear on every
route. The Island installs listeners once and ties their lifetime to its
activation cleanup. This narrow swap replaces only main and title. It assumes
identical language, head assets, scripts, chrome and persistent Island props.
Keep the normal ZFB swap when these vary or handle every varying field.
Native snapshots are skipped. Incoming CSS runs only with native support
and no reduced-motion preference. The fallback swaps immediately.
Use `data-zfb-reload` on ordinary forms that should submit natively.
