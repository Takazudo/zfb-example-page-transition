# Waymark · Page transitions with ZFB

Pick a directory and take it with you. Each example is a complete static site
with real links, zudo-react server markup, a persistent navigation Island and
its own CSS. There is no shared runtime, adapter or example package to install.

| I need to… | Start here | Live demo | Try |
| --- | --- | --- | --- |
| Keep the masthead still while reading | [Content](apps/content) | [Open Content demo](https://zfb-example-page-transition.zudolab.dev/) | Open the field notes and return from the last paragraph. |
| Explain a slow document request | [Overlay](apps/overlay) | [Open Overlay demo](https://zfb-example-page-transition-overlay.zudolab.dev/) | Compare the ordinary link with the labeled 1.5 s delay. |
| Replace a graphic in a dialog | [Dialog](apps/dialog) | [Open Dialog demo](https://zfb-example-page-transition-dialog.zudolab.dev/) | Open Sun, choose Peak, press Back and then Forward. |

## Run one

Use mise to install Node.js 26.13.1 and pnpm 12.26.0 (`engines.node` is
`>=26.13.1`). The CLI and runtime are both `10.0.1` from npm. From the
repository root, substituting `overlay` or `dialog` for `content` as needed,
run

```sh
mise install
pnpm install --frozen-lockfile
pnpm --dir apps/content check
pnpm --dir apps/content build
pnpm --dir apps/content preview
```

Open the printed URL. Use `pnpm --dir apps/content dev` for editing.
Collection links point at separate production origins. Run each directory
independently when working offline. For a standalone starter, copy the
`components`, `pages`, `public`, `styles`, `package.json`, `tsconfig.json`
and `zfb.config.json` entries into an empty directory. Run `pnpm install`
once to create the starter lockfile, then `pnpm check && pnpm build && pnpm preview`.
Omit the operator's deployment config and change the site links.

## Verify what readers see

From the root, run these commands after installation.

```sh
pnpm exec playwright install --with-deps chromium webkit
pnpm check && pnpm build
pnpm verify
pnpm test
pnpm dry-run
```

- `verify` packs each starter outside the workspace, creates and freezes its own
  lock, checks types, builds at root and under `/demo/nested/`, and serves
  unmodified output after stripping that prefix. Both browsers verify links,
  route and asset status, the logo and a missing route.
- `test` starts the three production previews on 4101–4103. See
  [the browser tests](tests/transitions.spec.mjs) and `test-results/`.
  Each viewport/theme pair captures the same route on entry, midway, settled
  and after a direct load. Pausing the incoming CSS animation at explicit
  times separates the motion from request latency. A held response, DOM
  identity probes, request counts, rendered frames and pixel checks cover the
  old-page, missing-mark and spinner regressions. Changed pixels should be
  confined to the ring between busy frames, and the settled main should match
  the direct route. The tests also cover failures, supersession, keyboard,
  history, reduced motion, forced colors, unsupported View Transitions and no JS.
  Linux Playwright WebKit and emulated forced colors do not establish results
  for an Apple device or Windows High Contrast.
- `dry-run` checks the three assets-only configs without credentials.
  See [deployment](DEPLOYMENT.md) and [reference decisions](REFERENCES.md).
