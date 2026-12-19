import Shell from "../components/Shell";
import Landscape from "../components/Landscape";
export default function Ridge() {
  return (
    <Shell title="Along the ridge">
      <article>
        <h1>Along the ridge</h1>
        <p>
          We reached the high point just as the shadows touched the stream.
          Every bend in the trail opened a new window through the trees.
        </p>
        <Landscape />
        <h2 id="descent" tabindex={-1}>
          The way down
        </h2>
        <p>
          Below the last switchback the light turned copper. We followed the
          stream out of the forest and reached the lake before dark.
        </p>
        <div class="row">
          <a class="button" href="/">
            ← Journal
          </a>
          <a href="/lake/">Next entry →</a>
        </div>
      </article>
    </Shell>
  );
}
