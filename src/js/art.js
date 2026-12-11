// The game's pictures, drawn as inline SVG so they need no image files.

export const LILY_PAD = `
<svg class="lily-pad" viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <radialGradient id="pad-shade" cx=".35" cy=".3">
      <stop offset="0" stop-color="#8fd67a"/>
      <stop offset="1" stop-color="#3f8f3f"/>
    </radialGradient>
  </defs>
  <path d="M50 50 L96 43 A46 46 0 1 0 96 58 Z" fill="url(#pad-shade)"/>
  <path d="M50 50 L14 30 M50 50 L10 62 M50 50 L40 92 M50 50 L44 8 M50 50 L78 88 M50 50 L80 14"
        stroke="#b8eba0" stroke-width="1.6" opacity=".55"/>
</svg>`;

export const FROG = `
<svg class="frog" viewBox="0 0 80 64" role="img" aria-label="Frog">
  <ellipse cx="40" cy="58" rx="30" ry="5" fill="#04202866"/>
  <ellipse cx="16" cy="52" rx="13" ry="7" fill="#2f8a3a"/>
  <ellipse cx="64" cy="52" rx="13" ry="7" fill="#2f8a3a"/>
  <ellipse cx="40" cy="38" rx="27" ry="21" fill="#45b04f"/>
  <ellipse cx="40" cy="45" rx="17" ry="11" fill="#c8f0a8"/>
  <circle cx="25" cy="18" r="11" fill="#45b04f"/>
  <circle cx="55" cy="18" r="11" fill="#45b04f"/>
  <circle cx="25" cy="17" r="7" fill="#fff"/>
  <circle cx="55" cy="17" r="7" fill="#fff"/>
  <circle cx="27" cy="18" r="3.6" fill="#10240f"/>
  <circle cx="57" cy="18" r="3.6" fill="#10240f"/>
  <path d="M27 33 Q40 42 53 33" stroke="#10240f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="20" cy="31" r="3" fill="#ff9fb3" opacity=".7"/>
  <circle cx="60" cy="31" r="3" fill="#ff9fb3" opacity=".7"/>
</svg>`;

export const LOTUS = `
<svg class="lotus" viewBox="0 0 60 44" aria-hidden="true">
  <path d="M30 40 C14 34 8 22 10 12 C20 16 27 26 30 40Z" fill="#ff8aa6"/>
  <path d="M30 40 C46 34 52 22 50 12 C40 16 33 26 30 40Z" fill="#ff8aa6"/>
  <path d="M30 40 C22 28 22 12 30 2 C38 12 38 28 30 40Z" fill="#ff6f91"/>
  <path d="M30 40 C18 34 16 26 18 22 C24 26 28 32 30 40Z M30 40 C42 34 44 26 42 22 C36 26 32 32 30 40Z" fill="#ffc2d1"/>
  <circle cx="30" cy="34" r="3" fill="#ffd76a"/>
</svg>`;
