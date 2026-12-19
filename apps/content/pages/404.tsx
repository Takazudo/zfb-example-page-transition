import Shell from "../components/Shell";

export default function Missing() {
  return (
    <Shell title="Page not found">
      <h1>Off the map.</h1>
      <p>This page does not exist.</p>
      <a class="button" href="/" data-zfb-reload="">
        Return home
      </a>
    </Shell>
  );
}
