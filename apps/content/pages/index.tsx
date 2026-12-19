import Shell from "../components/Shell";
import Landscape from "../components/Landscape";
export default function Index() {
  return (
    <Shell title="Page transitions">
      <div class="feature">
        <div>
          <h1>Page transitions</h1>
          <p>
            Three small ZFB sites to take apart. Start here and watch the
            heading slide in while the masthead stays put.
          </p>
          <a class="button" href="/notes/">
            Read the field notes →
          </a>
        </div>
        <Landscape />
      </div>
      <small>More patterns · separate sites</small>
      <a
        class="tile"
        href="https://zfb-example-page-transition-overlay.zudolab.dev/"
      >
        <strong>
          02 &nbsp; Delayed overlay <span class="external" aria-hidden="true" />
        </strong>
        <span>Try a slow trip from trail list to journal entry.</span>
      </a>
      <a
        class="tile"
        href="https://zfb-example-page-transition-dialog.zudolab.dev/"
      >
        <strong>
          03 &nbsp; Persistent dialog{" "}
          <span class="external" aria-hidden="true" />
        </strong>
        <span>Switch glyphs inside a single preview.</span>
      </a>
    </Shell>
  );
}
