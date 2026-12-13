// Copies Fluent Emoji 3D pictures (MIT, Microsoft via @lobehub/fluent-emoji-3d) for every emoji
// used in src/ into public/emoji/<codepoints>.webp, so they ship with the app and work offline.
// Runs automatically before `npm run dev` and `npm run build`.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
const ASSETS = join(ROOT, 'node_modules', '@lobehub', 'fluent-emoji-3d', 'assets');
const OUT = join(ROOT, 'public', 'emoji');

/** Same normalization as src/ui/Pic.tsx: code points in hex, without variation selector FE0F. */
export const keyOf = (s) => [...s].map((c) => c.codePointAt(0)).filter((cp) => cp !== 0xfe0f).map((cp) => cp.toString(16)).join('-');

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|mjs)$/.test(name) ? [p] : [];
  });
}

if (!existsSync(ASSETS)) {
  console.warn('sync-emoji: @lobehub/fluent-emoji-3d is not installed; the app will use system emoji.');
  process.exit(0);
}

const byKey = new Map();
for (const f of readdirSync(ASSETS)) byKey.set(keyOf(f.replace(/\.webp$/, '').split('-').map((h) => String.fromCodePoint(parseInt(h, 16))).join('')), f);

const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
const used = new Set();
for (const f of files(SRC)) {
  for (const { segment } of seg.segment(readFileSync(f, 'utf8'))) {
    if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(segment)) used.add(keyOf(segment));
  }
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const missing = [];
for (const key of used) {
  // Fall back to the base emoji when a skin-tone or other variant has no picture.
  const file = byKey.get(key) ?? byKey.get(key.split('-')[0]);
  if (file) copyFileSync(join(ASSETS, file), join(OUT, `${key}.webp`));
  else missing.push(key);
}
console.log(`sync-emoji: ${used.size - missing.length} pictures copied, ${missing.length} use system emoji${missing.length ? ` (${missing.join(' ')})` : ''}`);
