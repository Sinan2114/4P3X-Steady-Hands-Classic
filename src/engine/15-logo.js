// 4P3X AI™ · © 2026 Kyzel Kreates™
function marqueeLogo() {
  const line = (word, x, y, width, size, fill, shade) => {
    const label = (rise, border, ink, face) =>
      `<text x="${x}" y="${y + rise}" font-size="${size}"
        textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${face}"
        stroke="${ink}" stroke-width="${border}">${word}</text>`;
    return (
      label(11, 35, '#100d2b', '#100d2b') +
      label(3, 27, '#fff5d6', '#fff5d6') +
      label(3, 17, '#19132d', '#19132d') +
      label(5, 2, shade, shade) +
      label(0, 2, fill, fill)
    );
  };
  return `<h1 aria-label="Steady Hands™">
   <svg aria-hidden="true" focusable="false" viewBox="0 0 640 384">
    <g transform="rotate(-6 320 190)">
      <g stroke-width="15">
        <path stroke="#fc3e3c" d="M-780 127H420"/>
        <path stroke="#ff8538" d="M-780 146H420"/>
        <path stroke="#ffcf42" d="M-780 165H420"/>
        <path stroke="#fff0c7" d="M-780 184H420"/>
        <path stroke="#40dfdc" d="M-780 203H420"/>
      </g>
      <g stroke-linejoin="round" paint-order="stroke fill">
        ${line('STEADY', 51, 164, 538, 187, '#fff6d9', '#f6ae38')}
        ${line('HANDS', 60, 316, 515, 197, '#ff4438', '#b11b2d')}
      </g>
      <text x="590" y="209" font-family="Deck,sans-serif" font-size="48" fill="#fff6d9"
        stroke="#17102c" stroke-width="6" paint-order="stroke fill">™</text>
      <path fill="#ffd044" d="M39 7l7 18 18 6-18 6-7 18-7-18-18-6 18-6zM601 264l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/>
      <path fill="#fff6db" d="M619 8l4 12 13 4-13 5-4 12-5-12-12-5 12-4zM17 250l4 12 13 4-13 5-4 12-5-12-12-5 12-4z"/>
    </g>
   </svg>
  </h1>`;
}
