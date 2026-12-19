import Shell from "../components/Shell";
import Landscape from "../components/Landscape";
export default function Notes() {
  return (
    <Shell title="Field notes">
      <article>
        <h1>Keep your bearings.</h1>
        <p>
          A trail marker is useful because it stays where you expect it. The
          same goes for the Waymark logo. Follow the links below and watch the
          edges of the page.
        </p>
        <a href="#motion">Jump to the motion notes ↓</a>
        <Landscape />
        <h2>A steady landmark</h2>
        <p>
          The browser keeps the header and its orange mark in place. ZFB fetches
          another real document and our swap changes only its title and the main
          reading area.
        </p>
        <h2 id="motion" tabindex={-1}>
          Motion notes
        </h2>
        <p>
          The next heading starts twelve pixels above its resting point at a
          sixteen-pixel root size. It settles over 300 ms. The previous
          paragraph is already gone when that starts.
        </p>
        <p>
          Prefer less motion? The new text appears in place. Without JavaScript,
          the same links open the complete documents.
        </p>
        <div class="row">
          <a class="button" href="/">
            ← All patterns
          </a>
          <a href="#">Back to top ↑</a>
        </div>
      </article>
    </Shell>
  );
}
