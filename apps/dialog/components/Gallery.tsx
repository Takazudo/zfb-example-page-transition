import type { Child } from "@takazudo/zfb/zudo-react";
export const glyphs = [
  {
    id: "sun",
    name: "Sun",
    shape: (
      <>
        <circle cx="48" cy="48" r="18" />
        {Array.from({ length: 8 }, (_, i) => (
          <path transform={`rotate(${45 * i} 48 48)`} d="M48 10v8" />
        ))}
      </>
    ),
  },
  {
    id: "peak",
    name: "Peak",
    shape: (
      <>
        <path d="M6 77 35 21l16 30 12-19 27 45Z" />
        <path d="m24 43 11 7 10-10" />
      </>
    ),
  },
  {
    id: "pine",
    name: "Pine",
    shape: (
      <>
        <path d="M48 8 24 39h12L15 69h66L60 39h12Z" />
        <path d="M48 69v18" />
      </>
    ),
  },
  {
    id: "moon",
    name: "Moon",
    shape: (
      <>
        <path d="M77 60A34 34 0 0 1 37 12a35 35 0 1 0 40 48Z" />
        <path d="M68 14v24M56 26h24" />
      </>
    ),
  },
];
function Icon({ shape }: { shape: Child }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {shape}
    </svg>
  );
}
export default function Gallery() {
  return (
    <>
      <div class="tiles">
        {glyphs.map(({ id, name, shape }) => (
          <a class="glyph" data-pick={id} data-zfb-reload="" href={"#" + id}>
            <Icon shape={shape} />
            {name}
          </a>
        ))}
      </div>
      {glyphs.map(({ id, name, shape }) => (
        <section id={id} class="fallback">
          <h2>{name}</h2>
          <Icon shape={shape} />
          <a href="#">Close preview</a>
        </section>
      ))}
    </>
  );
}
