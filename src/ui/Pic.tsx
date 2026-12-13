import type { JSX } from 'preact';
import { ART, ART_TOKEN, Art } from './art';

/** Same normalization as scripts/sync-emoji.mjs. */
export const emojiKey = (s: string) =>
  [...s]
    .map((c) => c.codePointAt(0)!)
    .filter((cp) => cp !== 0xfe0f)
    .map((cp) => cp.toString(16))
    .join('-');

const PICTO = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
const broken = new Set<string>();

function graphemes(text: string): string[] {
  if (segmenter) return Array.from(segmenter.segment(text), (s) => s.segment);
  return Array.from(text);
}

export function emojiUrl(emoji: string): string {
  return `${import.meta.env.BASE_URL}emoji/${emojiKey(emoji)}.webp`;
}

/** One emoji drawn with the bundled Fluent 3D picture, falling back to the system emoji. */
export function Emoji({ e, class: cls = '' }: { e: string; class?: string }) {
  if (broken.has(e)) return <span class={cls}>{e}</span>;
  return (
    <img
      class={`emo ${cls}`}
      src={emojiUrl(e)}
      alt={e}
      draggable={false}
      onError={(ev) => {
        broken.add(e);
        const span = document.createElement('span');
        span.textContent = e;
        span.className = cls;
        (ev.currentTarget as HTMLImageElement).replaceWith(span);
      }}
    />
  );
}

/** Renders text, swapping each emoji for its picture and each :art: token (e.g. ":tadpole:") for its drawing. */
export function Pic({ text }: { text: string | number }): JSX.Element {
  const s = String(text);
  const hasArt = s.includes(':') && new RegExp(ART_TOKEN.source).test(s);
  if (!PICTO.test(s) && !hasArt) return <>{s}</>;
  const out: (string | JSX.Element)[] = [];
  const pieces = hasArt ? s.split(new RegExp(`(${ART_TOKEN.source})`)) : [s];
  // split() with a capture group inside a capture group yields [text, token, name, text, ...].
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (hasArt && i % 3 === 1) {
      const name = pieces[i + 1];
      out.push(ART[name] ? <Art name={name} /> : piece);
      i++;
      continue;
    }
    if (!piece) continue;
    let buf = '';
    for (const g of graphemes(piece)) {
      if (PICTO.test(g)) {
        if (buf) out.push(buf);
        buf = '';
        out.push(<Emoji e={g} />);
      } else buf += g;
    }
    if (buf) out.push(buf);
  }
  return <>{out}</>;
}
