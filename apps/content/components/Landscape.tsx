export default function Landscape() {
  return (
    <svg
      class="art"
      viewBox="0 0 560 384"
      role="img"
      aria-label="An orange sun setting behind pine-covered ridges"
    >
      <path fill="#f3d9a2" d="M0 0h560v384H0z" />
      <circle fill="#fa7243" cx="365" cy="140" r="92" />
      <path fill="#bf8957" d="M0 191 132 97l172 99 146-68 110 43v213H0Z" />
      <path fill="#6a907d" d="m0 150 210 77 126-54 74 33 150-53v231H0Z" />
      <path fill="#33695e" d="m0 278 153-69 228 40 179-61v196H0Z" />
      <path fill="#163e39" d="m0 231 147 47 123 49 290-72v129H0Z" />
      <path
        fill="#f4d9a6"
        d="M150 384q26-40 125-57 217-34 67-54 195 17-38 65-55 15-54 46Z"
      />
      {[18, 62, 102, 142, 436, 486, 535].map((x, i) => (
        <path
          fill="#163e39"
          transform={`translate(${x} ${i < 4 ? 211 + i * 17 : 252 - i * 5}) scale(${i % 2 ? 0.72 : 1})`}
          d="M0-48 29 45H7v34H-6V45h-23Z"
        />
      ))}
      <path
        fill="none"
        stroke="#263e35"
        stroke-width="4"
        d="M139 61q14 0 20 9 5-9 20-9m19 18q10 0 15 7 5-7 16-7"
      />
    </svg>
  );
}
