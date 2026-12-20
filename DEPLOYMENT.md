# Deployment ownership

Only the operator can confirm availability. Check existing Worker ownership,
traffic, DNS records, routes, certificates and custom domains before setup.
Stop on a conflict. Do not take over an existing service. Track setup and
actual HTTPS results in [issue 4](https://github.com/Takazudo/zfb-example-page-transition/issues/4).

| Directory | Existing Worker required | Intended custom domain |
| --- | --- | --- |
| apps/content | zfb-example-page-transition | zfb-example-page-transition.zudolab.dev |
| apps/overlay | zfb-example-page-transition-overlay | zfb-example-page-transition-overlay.zudolab.dev |
| apps/dialog | zfb-example-page-transition-dialog | zfb-example-page-transition-dialog.zudolab.dev |

Each directory owns its own `cloudflare.config.ts` and `dist/`. No Worker
script, database, wildcard, preview or workers.dev endpoint is needed.
The operator attaches each hostname to its pre-created Worker, with previews
and workers.dev disabled. Provide `CLOUDFLARE_ACCOUNT_ID` and a scoped
`CLOUDFLARE_API_TOKEN` as GitHub Actions secrets for reading settings and
deploying these Workers. No DNS or zone administration in CI. Confirm the
scope before enabling delivery. Do not also enable Workers Builds.

[Sites](.github/workflows/sites.yml) installs Node.js 26.13.1 and pnpm 12.26.0
from `mise.toml`, then verifies PRs without deployment secrets.
Pushes to main serialize without interrupting an upload. After verification,
[deploy.mjs](tests/deploy.mjs) checks the dry-run configs, requires existing
Workers, checks main before each upload and runs `pnpm exec cf deploy ./dist`
from each directory. It compares the status and SHA-256 of each file on HTTPS,
including a unique 404 probe. Both child hosts must pass before the collection
is published. A partial run is not a complete deployment. Resolve the operator
issue, then rerun the current main workflow and verify all three receipts.
To exercise the custom domains once provisioned, run
`LIVE=1 pnpm test -g '1440 light|390 dark|direct links without JavaScript'`.
