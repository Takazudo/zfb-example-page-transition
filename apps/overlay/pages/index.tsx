import Shell from "../components/Shell";
import Landscape from "../components/Landscape";
export default function Journal() {
  return (
    <Shell title="Trail journal">
      <h1>Trail journal</h1>
      <p>
        Open an entry at normal speed, or simulate a slow connection to see a
        loading scrim after 120 ms.
      </p>
      <div class="feature">
        <Landscape />
        <div>
          <small>4.6 km · 2 hours</small>
          <h2>Along the ridge</h2>
          <p>A last walk through the pines before the short days set in.</p>
          <div class="row">
            <a class="button" href="/ridge/">
              Read entry →
            </a>
            <a href="/ridge/" data-slow="">
              Simulate 1.5 s delay
            </a>
          </div>
        </div>
      </div>
      <a class="tile" href="/lake/">
        <strong>Down to the lake →</strong>
        <span>1.8 km · 45 minutes</span>
      </a>
    </Shell>
  );
}
