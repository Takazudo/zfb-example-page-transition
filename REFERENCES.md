# Why these boundaries

All fixtures, illustrations and example implementations here are original.
No reference project code or artwork is vendored. The following are behavior
and configuration references. Package licenses travel with the npm packages.

- [ZFB release source](https://github.com/Takazudo/zudo-front-builder/tree/8cc115a00a8d68d8f900dd4fded428ef1ed36cf8/packages/zfb-runtime/src/client-router)
  corresponds to the npm gitHead of both `10.0.0` packages. It includes
  [the empty fragment fix](https://github.com/Takazudo/zudo-front-builder/commit/dd4097a82931f4d44ab70ff7b5df3e27c8beb41e).
  Compare the installed `dist/client-router/{events,router}.js` with the
  [router guide](https://zfb.zudolab.dev/docs/build-with-zfb/components-interactivity/client-side-routing/).
  ZFB owns interception, cancellation, scroll and history. Native transitions
  can still run with fallback swap. Skip their snapshot effect explicitly.
- [zudo-icons](https://github.com/Takazudo/zudo-icons/tree/58bf699607b069657f7cdc020eadfb7e8fa9782e/site)
  [#83](https://github.com/Takazudo/zudo-icons/pull/83) and
  [#86](https://github.com/Takazudo/zudo-icons/pull/86) separate a document
  change from a local preview. This gallery uses four original SVGs and a
  fragment, with no catalog or release-specific verification loader.
  [#88](https://github.com/Takazudo/zudo-icons/pull/88) and
  [#90](https://github.com/Takazudo/zudo-icons/pull/90) explain the danger
  of clearing feedback at preparation and drawing a gap with color alone.
  [#92](https://github.com/Takazudo/zudo-icons/pull/92) supplies the expected
  300 ms ease-out, −0.75rem travel and 20% starting opacity.
  [#94](https://github.com/Takazudo/zudo-icons/pull/94) motivates keeping
  the actual logo connected and resolving its shared resource before history
  changes. A surviving header by itself proves very little.
- [zudo-doc](https://github.com/zudolab/zudo-doc/tree/2952bda5b12c5fff50c8075ec0b17a2e702392cd/packages/zudo-doc/src)
  separates chrome from reading motion. We skip the outgoing fade.
  [The focus regression](https://github.com/zudolab/zudo-doc/commit/524a440f18a5aa86c5812ad4431a04df5afe0240)
  is why the tests leave a long page by keyboard and check scroll. Here chrome
  never moves. [#4935](https://github.com/zudolab/zudo-doc/pull/4935)
  concerns inert audio/video after a swap. These fixtures use no such media.
- [Blog](https://github.com/Takazudo/zfb-example-blog/tree/2e582604cd1d1e10f526a14fa48ffec892e8584c)
  shows the assets-only cf deployment. We disable previews and verify sibling
  hosts before shipping the index. [zudo-react lessons](https://github.com/Takazudo/zfb-example-zudo-react/tree/7483f0cf123a9ff2390057c5b80ae954a05daf8d)
  demonstrate small independently readable components.
