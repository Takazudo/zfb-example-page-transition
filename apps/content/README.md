# Keep the shell, replace the article

Use mise with Node.js 26.13.1, pnpm 12.26.0 and the pinned ZFB 10.0.1 packages.
From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm --dir apps/content check
pnpm --dir apps/content build
pnpm --dir apps/content preview
```

Open the printed address. For an independent copy, unpack the result of
`pnpm --dir apps/content pack` outside the workspace, enter `package/` and run
`pnpm install && pnpm check && pnpm build && pnpm preview`.

Start at `/`, open `/notes/`, jump to `#motion` and return from the bottom.
Copy `components/Shell.tsx`, `components/Navigation.tsx`, `public/mark.svg`
and the `enter` and `.arrive` rules from `styles/global.css`. Adapt the
links in `pages/index.tsx` and `pages/notes.tsx`. Use the same shell on both.
Keep the logo image attached and resolve its URL before the first history
write. Focus the fragment or main with preventScroll after the router settles.
If a link is supposed to do a full document load, add `data-zfb-reload`.

## Adapt the shell

The same `ClientRouter` and `Island persist="navigation"` appear on every
route. The Island installs listeners once and ties their lifetime to its
activation cleanup. This narrow swap replaces only main and title. It assumes
identical language, head assets, scripts, chrome and persistent Island props.
Keep the normal ZFB swap when these vary or handle every varying field.
Native snapshots are skipped. Incoming CSS runs only with native support
and no reduced-motion preference. The fallback swaps immediately.
Use `data-zfb-reload` on ordinary forms that should submit natively.
