import Shell from "../components/Shell";
import Gallery from "../components/Gallery";
export default function Index() {
  return (
    <Shell title="Glyph library">
      <h1>Trail symbols</h1>
      <p>
        Choose a symbol, then switch designs without leaving the dialog. Copy
        its URL to share the selected preview.
      </p>
      <Gallery />
      <a href="/guide/">How the preview works →</a>
    </Shell>
  );
}
