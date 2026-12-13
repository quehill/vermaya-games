import type { JSX } from 'preact';

// Hand-drawn pictures for things that have no emoji. Content uses them as tokens like ":chrysalis:"
// anywhere a picture can go (labels, rows, scenes); <Pic> swaps the token for the drawing.
// Drawn on a 64×64 grid with flat colours and a soft highlight, to sit nicely next to the 3D emoji.

const OUTLINE = { stroke: '#2b2d42', 'stroke-width': 1.5, 'stroke-linejoin': 'round' as const };

function Chrysalis() {
  return (
    <>
      <path d="M6 10 Q32 3 58 10" stroke="#7a4b26" stroke-width="5" stroke-linecap="round" fill="none" />
      <path d="M32 7 L32 15" stroke="#c9c2b0" stroke-width="2" />
      <path d="M32 14 C43 16 47 29 45 41 C43 53 36 60 32 61 C28 60 21 53 19 41 C17 29 21 16 32 14 Z" fill="#5cb83a" {...OUTLINE} />
      <path d="M32 14 C26 17 22 28 23 40 C24 51 29 58 32 61 C28 60 21 53 19 41 C17 29 21 16 32 14 Z" fill="#3f8f2a" />
      <path d="M21 30 Q32 35 43 30" stroke="#1f5a16" stroke-width="1.6" fill="none" />
      <circle cx="26" cy="31.5" r="1.8" fill="#f2c230" />
      <circle cx="32" cy="33.5" r="1.8" fill="#f2c230" />
      <circle cx="38" cy="31.5" r="1.8" fill="#f2c230" />
      <path d="M24 44 Q32 48 40 44 M27 52 Q32 55 37 52" stroke="#2f7a22" stroke-width="1.4" fill="none" />
      <ellipse cx="36" cy="23" rx="3" ry="6" fill="#fff" opacity="0.35" />
    </>
  );
}

function Tadpole() {
  return (
    <>
      <path d="M32 30 C40 22 46 40 54 30 C58 26 61 30 60 33 C55 42 44 34 33 40 Z" fill="#7d7a52" {...OUTLINE} />
      <ellipse cx="22" cy="33" rx="14" ry="12" fill="#57553a" {...OUTLINE} />
      <circle cx="15" cy="29" r="4" fill="#fff" stroke="#2b2d42" stroke-width="1" />
      <circle cx="14" cy="29" r="2" fill="#1d1d1d" />
      <path d="M10 38 Q14 41 18 39" stroke="#2b2d42" stroke-width="1.3" fill="none" stroke-linecap="round" />
      <ellipse cx="25" cy="27" rx="5" ry="3" fill="#fff" opacity="0.3" />
    </>
  );
}

function Froglet() {
  return (
    <>
      <path d="M44 42 C52 42 58 44 61 47 C56 49 50 48 44 47 Z" fill="#6fae3f" {...OUTLINE} />
      <path d="M14 48 C8 50 6 56 12 57 L22 55 Z" fill="#4e9a2f" {...OUTLINE} />
      <path d="M44 48 C50 50 52 56 46 57 L36 55 Z" fill="#4e9a2f" {...OUTLINE} />
      <ellipse cx="29" cy="42" rx="18" ry="13" fill="#6cc04a" {...OUTLINE} />
      <circle cx="20" cy="28" r="6.5" fill="#6cc04a" {...OUTLINE} />
      <circle cx="38" cy="28" r="6.5" fill="#6cc04a" {...OUTLINE} />
      <circle cx="20" cy="27" r="3.6" fill="#fff" />
      <circle cx="38" cy="27" r="3.6" fill="#fff" />
      <circle cx="20.5" cy="27.5" r="2" fill="#1d1d1d" />
      <circle cx="37.5" cy="27.5" r="2" fill="#1d1d1d" />
      <path d="M21 42 Q29 47 37 42" stroke="#2b2d42" stroke-width="1.5" fill="none" stroke-linecap="round" />
      <path d="M20 54 L18 58 M38 54 L40 58" stroke="#2b2d42" stroke-width="1.5" stroke-linecap="round" />
      <ellipse cx="25" cy="36" rx="6" ry="3" fill="#fff" opacity="0.3" />
    </>
  );
}

function Sapling() {
  return (
    <>
      <ellipse cx="32" cy="56" rx="22" ry="6" fill="#8a5a33" {...OUTLINE} />
      <path d="M32 55 L32 20" stroke="#7a4b26" stroke-width="3.2" stroke-linecap="round" />
      <path d="M32 40 L22 31 M32 33 L42 25" stroke="#7a4b26" stroke-width="2.2" stroke-linecap="round" />
      <ellipse cx="19" cy="28" rx="7" ry="4.5" transform="rotate(-30 19 28)" fill="#4caf50" {...OUTLINE} />
      <ellipse cx="45" cy="22" rx="7" ry="4.5" transform="rotate(-25 45 22)" fill="#4caf50" {...OUTLINE} />
      <ellipse cx="25" cy="16" rx="7" ry="4.5" transform="rotate(35 25 16)" fill="#5cc062" {...OUTLINE} />
      <ellipse cx="38" cy="12" rx="7" ry="4.5" transform="rotate(-35 38 12)" fill="#5cc062" {...OUTLINE} />
      <ellipse cx="32" cy="20" rx="4" ry="6" fill="#43a047" {...OUTLINE} />
    </>
  );
}

function Seed() {
  return (
    <>
      <path d="M32 5 C45 17 47 40 32 59 C17 40 19 17 32 5 Z" fill="#2f2f33" {...OUTLINE} />
      <path d="M32 10 L32 54 M26 17 Q22 36 29 52 M38 17 Q42 36 35 52" stroke="#d9d9d9" stroke-width="2" fill="none" stroke-linecap="round" />
      <ellipse cx="27" cy="24" rx="2.5" ry="7" fill="#fff" opacity="0.3" />
    </>
  );
}

export const ART: Record<string, { name: string; draw: () => JSX.Element }> = {
  chrysalis: { name: 'chrysalis', draw: Chrysalis },
  tadpole: { name: 'tadpole', draw: Tadpole },
  froglet: { name: 'froglet', draw: Froglet },
  sapling: { name: 'young tree', draw: Sapling },
  seed: { name: 'seed', draw: Seed },
};

/** Matches an :art: token. */
export const ART_TOKEN = /:([a-z][a-z-]*):/g;

/** Spoken form of text: art tokens become their names. */
export function sayArt(text: string): string {
  return text.replace(ART_TOKEN, (m, name: string) => ART[name]?.name ?? m);
}

export function Art({ name, class: cls = '' }: { name: string; class?: string }) {
  const art = ART[name];
  if (!art) return <span class={cls}>{`:${name}:`}</span>;
  return (
    <svg class={`emo art ${cls}`} viewBox="0 0 64 64" role="img" aria-label={art.name}>
      {art.draw()}
    </svg>
  );
}
