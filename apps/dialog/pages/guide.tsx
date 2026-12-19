import Shell from "../components/Shell";
export default function Guide() {
  return (
    <Shell title="Preview guide">
      <article>
        <h1>One dialog, four symbols.</h1>
        <p>
          Opening a symbol adds one history entry. Switching symbols replaces
          it. Press Back to return to the grid or Forward to reopen the last
          symbol.
        </p>
        <p>
          On a shared link, Escape removes the fragment and keeps you here. Try
          a direct link to the moon.
        </p>
        <div class="row">
          <a class="button" href="/#moon">
            Open Moon →
          </a>
          <a href="/">All symbols</a>
        </div>
      </article>
    </Shell>
  );
}
