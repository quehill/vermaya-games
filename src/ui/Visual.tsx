import { useState } from 'preact/hooks';
import { speak } from '../engine/speech';
import { visibleLength } from '../engine/question';
import { Pic } from './Pic';
import { sayArt } from './art';
import { defaultCut, outline, piecesEqual, shapePieces, toPoints } from '../engine/geometry';
import type { CoinName, NumberLineVisual, SceneVisual, ShapeName, Shaded, Visual } from '../engine/types';

/** Draws a 2D shape, optionally cut into parts with some shaded (fractions). */
export function ShapeSvg({ shape, shaded, size = 120 }: { shape: ShapeName; shaded?: Shaded; size?: number }) {
  const fill = shaded ? '#fff' : '#7b9cff';
  const stroke = '#2b2d42';
  const pieces = shaded ? shapePieces(shape, shaded.parts, shaded.cut, shaded.unequal) : null;
  let body;
  if (shape === 'circle') body = <circle cx="50" cy="50" r="42" fill={fill} stroke={stroke} stroke-width="4" />;
  else if (shape === 'oval') body = <ellipse cx="50" cy="50" rx="46" ry="30" fill={fill} stroke={stroke} stroke-width="4" />;
  else body = <polygon points={toPoints(outline(shape))} fill={fill} stroke={stroke} stroke-width="4" stroke-linejoin="round" />;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={describeShape(shape, shaded)}>
      {body}
      {pieces?.map((p, i) => (
        <polygon points={toPoints(p)} fill={i < shaded!.filled ? '#ff8a5b' : 'transparent'} stroke={stroke} stroke-width="3" stroke-linejoin="round" />
      ))}
    </svg>
  );
}

function describeShape(shape: ShapeName, shaded?: Shaded): string {
  if (!shaded) return shape;
  const pieces = shapePieces(shape, shaded.parts, shaded.cut ?? defaultCut(shape), shaded.unequal);
  const equal = pieces ? piecesEqual(pieces) : !shaded.unequal;
  return `${shape} cut into ${shaded.parts} ${equal ? 'equal' : 'not equal'} parts${shaded.filled ? `, ${shaded.filled} shaded` : ''}`;
}

/** Real diameters in mm (US Mint) and the photo for each coin. */
export const COIN_INFO: Record<CoinName, { cents: number; mm: number; file: string; person: string }> = {
  penny: { cents: 1, mm: 19.05, file: 'penny.png', person: 'Abraham Lincoln' },
  nickel: { cents: 5, mm: 21.21, file: 'nickel.jpg', person: 'Thomas Jefferson' },
  dime: { cents: 10, mm: 17.91, file: 'dime.png', person: 'Franklin D. Roosevelt' },
  quarter: { cents: 25, mm: 24.26, file: 'quarter.jpg', person: 'George Washington' },
};

/** Pixels per millimetre, so a quarter is about 64px and the other coins keep their true sizes. */
const PX_PER_MM = 64 / 24.26;

/** How each coin looks, without its name (screen-reader label for "which coin is…" pictures). */
const LOOK: Record<CoinName, string> = {
  penny: 'copper coin',
  nickel: 'big silver coin with a smooth edge',
  dime: 'smallest silver coin',
  quarter: 'biggest silver coin',
};

export const coinLook = (coin: CoinName) => LOOK[coin];

export const coinUrl = (coin: CoinName) => `${import.meta.env.BASE_URL}coins/${COIN_INFO[coin].file}`;

/**
 * A photo of the coin (heads side), sized in true proportion to the real coins.
 * `value` and `name` add a small label under the coin; `plain` is the photo only.
 */
export function Coin({ coin, show = 'value' }: { coin: CoinName; show?: 'value' | 'name' | 'plain' }) {
  const c = COIN_INFO[coin];
  const size = Math.round(c.mm * PX_PER_MM);
  const img = (
    <img
      class="coin-photo"
      src={coinUrl(coin)}
      alt={show === 'plain' ? LOOK[coin] : coin}
      width={size}
      height={size}
      style={{ width: `${size}px`, height: `${size}px` }}
      draggable={false}
    />
  );
  if (show === 'plain') return <span class="coin">{img}</span>;
  return (
    <span class="coin">
      {img}
      <small class="coin-label">{show === 'value' ? `${c.cents}¢` : coin}</small>
    </span>
  );
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const hAngle = ((hour % 12) + minute / 60) * 30;
  const mAngle = minute * 6;
  const hand = (angle: number, len: number, width: number, color: string) => {
    const r = ((angle - 90) * Math.PI) / 180;
    return <line x1="50" y1="50" x2={50 + len * Math.cos(r)} y2={50 + len * Math.sin(r)} stroke={color} stroke-width={width} stroke-linecap="round" />;
  };
  return (
    <svg class="clock" viewBox="0 0 100 100" role="img" aria-label="clock">
      <circle cx="50" cy="50" r="47" fill="#fff" stroke="#2b2d42" stroke-width="3" />
      {Array.from({ length: 60 }, (_, i) => {
        const r = ((i * 6 - 90) * Math.PI) / 180;
        const inner = i % 5 === 0 ? 40 : 43;
        return <line x1={50 + inner * Math.cos(r)} y1={50 + inner * Math.sin(r)} x2={50 + 46 * Math.cos(r)} y2={50 + 46 * Math.sin(r)} stroke="#2b2d42" stroke-width={i % 5 === 0 ? 1.6 : 0.6} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const r = ((n * 30 - 90) * Math.PI) / 180;
        return (
          <text x={50 + 33 * Math.cos(r)} y={50 + 33 * Math.sin(r) + 3.5} text-anchor="middle" font-size="10" font-weight="700" fill="#2b2d42">
            {n}
          </text>
        );
      })}
      {hand(hAngle, 22, 4.5, '#2b2d42')}
      {hand(mAngle, 36, 2.5, '#ff5b5b')}
      <circle cx="50" cy="50" r="3" fill="#2b2d42" />
    </svg>
  );
}

export function Blocks({ hundreds, tens, ones }: { hundreds: number; tens: number; ones: number }) {
  return (
    <div class="blocks" aria-label={`${hundreds} hundreds, ${tens} tens, ${ones} ones`}>
      {Array.from({ length: hundreds }, () => (
        <span class="flat" />
      ))}
      {Array.from({ length: tens }, () => (
        <span class="rod" />
      ))}
      <span class="ones">
        {Array.from({ length: ones }, () => (
          <span class="cube" />
        ))}
      </span>
    </div>
  );
}

function Bond({ whole, parts }: Extract<Visual, { type: 'bond' }>) {
  const circle = (x: number, y: number, v: number | '?') => (
    <>
      <circle cx={x} cy={y} r="20" fill={v === '?' ? '#fff0e8' : '#fff'} stroke="#2b2d42" stroke-width="3" />
      <text x={x} y={y + 7} text-anchor="middle" font-size="20" font-weight="800" fill="#2b2d42">
        {v}
      </text>
    </>
  );
  return (
    <svg class="bond" viewBox="0 0 160 120" role="img" aria-label="number bond">
      <line x1="80" y1="30" x2="35" y2="90" stroke="#2b2d42" stroke-width="3" />
      <line x1="80" y1="30" x2="125" y2="90" stroke="#2b2d42" stroke-width="3" />
      {circle(80, 28, whole)}
      {circle(35, 92, parts[0])}
      {circle(125, 92, parts[1])}
    </svg>
  );
}

/** Objects a child can tap to count: each tap numbers the object and says the number. */
function TapObjects({ emoji, count, tappable }: { emoji: string; count: number; tappable?: boolean }) {
  const [order, setOrder] = useState<number[]>([]);
  return (
    <div class="objects">
      {Array.from({ length: count }, (_, i) => {
        const n = order.indexOf(i);
        return tappable ? (
          <button
            class={`obj ${n >= 0 ? 'counted' : ''}`}
            aria-label={n >= 0 ? `counted ${n + 1}` : 'count me'}
            onClick={() => {
              if (n >= 0) return;
              const next = [...order, i];
              setOrder(next);
              speak(String(next.length));
            }}
          >
            <Pic text={emoji} />
            {n >= 0 ? <span class="obj-n">{n + 1}</span> : null}
          </button>
        ) : (
          <span class="obj"><Pic text={emoji} /></span>
        );
      })}
    </div>
  );
}

function Frame({ filled, colorAt }: { filled: number; colorAt?: (i: number) => string }) {
  return (
    <div class="tenframe">
      {Array.from({ length: 10 }, (_, i) => (
        <span class="cell">{i < filled ? <span class={`dot ${colorAt ? colorAt(i) : ''}`} /> : null}</span>
      ))}
    </div>
  );
}

// Dice-style layouts make small quantities subitizable at a glance.
const DICE: Record<number, number[]> = {
  0: [],
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Die({ n }: { n: number }) {
  return (
    <div class="dice">
      {Array.from({ length: 9 }, (_, i) => (
        <span class="cell">{DICE[n]?.includes(i) ? <span class="dot" /> : null}</span>
      ))}
    </div>
  );
}

/** 1–6 as one die; 7–10 as two dice (5 and the rest, unless a split is given). */
export function dotsSplit(count: number, split?: [number, number]): [number, number] {
  if (split) return split;
  return count <= 6 ? [count, 0] : [5, count - 5];
}

function NumberLine(v: NumberLineVisual) {
  const { min, max, step, minorStep, labels, blanks = [], mark, marks = [], points = [], jumps = [], compact } = v;
  const W = compact ? 260 : 320;
  const pad = compact ? 22 : 20;
  const arrows = [...(mark !== undefined ? [mark] : []), ...marks];
  const arcSpace = jumps.length ? 46 : 0;
  const lineY = 8 + Math.max(arcSpace, arrows.length ? 22 : 4);
  const labelY = lineY + (compact ? 36 : 30);
  const H0 = lineY + (labels.length || blanks.length ? (compact ? 46 : 40) : 16);
  const x = (n: number) => pad + ((n - min) / (max - min)) * (W - pad * 2);
  const ticks = (by: number) => {
    const out: number[] = [];
    for (let i = 0; min + i * by <= max + 1e-9; i++) out.push(min + i * by);
    return out;
  };
  const font = compact ? 20 : 15;
  // Labels too close to the one before drop to a second row so they don't run together.
  const placed: { t: number; row: number }[] = [];
  const lastX = [-Infinity, -Infinity];
  for (const t of [...labels].sort((a, b) => a - b)) {
    const half = (String(t).length * font * 0.62) / 2;
    const row = x(t) - half >= lastX[0] + 3 ? 0 : x(t) - half >= lastX[1] + 3 ? 1 : 0;
    placed.push({ t, row });
    lastX[row] = x(t) + half;
  }
  const H = H0 + (placed.some((p) => p.row) ? font : 0);
  return (
    <svg class={`numberline ${compact ? 'compact' : ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={describeVisual(v)}>
      <line x1={pad - 6} y1={lineY} x2={W - pad + 6} y2={lineY} stroke="currentColor" stroke-width={compact ? 3.5 : 3} />
      {minorStep
        ? ticks(minorStep).map((t) => <line x1={x(t)} y1={lineY - 4} x2={x(t)} y2={lineY + 4} stroke="currentColor" stroke-width="1.5" />)
        : null}
      {ticks(step).map((t) => {
        const long = labels.includes(t) || blanks.includes(t);
        return <line x1={x(t)} y1={lineY - (long ? 10 : 7)} x2={x(t)} y2={lineY + (long ? 10 : 7)} stroke="currentColor" stroke-width="2" />;
      })}
      {placed.map(({ t, row }) => (
        <text x={x(t)} y={labelY + row * font} text-anchor="middle" font-size={font} font-weight="700" fill="currentColor">
          {t}
        </text>
      ))}
      {blanks.map((t) => (
        <>
          <rect x={x(t) - 15} y={labelY - font} width="30" height={font + 8} rx="5" fill="#fff0e8" stroke="#ff8a5b" stroke-width="2" stroke-dasharray="4 2" />
          <text x={x(t)} y={labelY} text-anchor="middle" font-size={font} font-weight="800" fill="#ff8a5b">
            ?
          </text>
        </>
      ))}
      {jumps.map((j) => {
        const x1 = x(j.from);
        const x2 = x(j.to);
        const w = Math.abs(x2 - x1);
        const h = Math.min(arcSpace - 14, 10 + w * 0.35);
        const mid = (x1 + x2) / 2;
        // Arrowhead along the curve's direction where it lands.
        const ang = Math.atan2(2 * h, x2 - mid);
        const head = (a: number) => `${x2 - 7 * Math.cos(ang + a)},${lineY - 2 - 7 * Math.sin(ang + a)}`;
        return (
          <>
            <path d={`M ${x1} ${lineY - 2} Q ${mid} ${lineY - 2 - 2 * h} ${x2} ${lineY - 2}`} fill="none" stroke="#4f7cff" stroke-width="2.5" />
            <polygon points={`${x2},${lineY - 2} ${head(0.45)} ${head(-0.45)}`} fill="#4f7cff" />
            {j.label && w >= 14 ? (
              <text x={mid} y={lineY - h - 6} text-anchor="middle" font-size={w < 26 ? 10 : 13} font-weight="800" fill="#2b4fc7">
                {j.label}
              </text>
            ) : null}
          </>
        );
      })}
      {points.map((p) => (
        <circle cx={x(p)} cy={lineY} r={compact ? 6 : 5} fill="#4f7cff" stroke="#fff" stroke-width="1.5" />
      ))}
      {arrows.map((m) => (
        <path d={`M ${x(m)} ${lineY - 3} l ${compact ? -10 : -8} -${compact ? 17 : 14} h ${compact ? 20 : 16} z`} fill="#ff5b5b" />
      ))}
    </svg>
  );
}

function Scene(v: SceneVisual) {
  const { items, ground } = v;
  return (
    <div class="scene" role="img" aria-label={describeVisual(v)}>
      {ground ? <div class="scene-ground" /> : null}
      {items.map((it) => (
        <span
          class="scene-item"
          style={{
            left: `${it.x}%`,
            top: `${it.y}%`,
            fontSize: `${it.size ?? 22}cqw`,
            zIndex: it.z ?? 1,
            transform: `translate(-50%, -50%)${it.flip ? ' scaleX(-1)' : ''}`,
            clipPath: it.clipBottom ? `inset(0 0 ${Math.round(it.clipBottom * 100)}% 0)` : undefined,
          }}
        >
          <Pic text={it.e} />
        </span>
      ))}
    </div>
  );
}

const plural = (n: number, w: string) => `${n} ${n === 1 ? w : `${w}s`}`;

/** Words for a picture, used as its screen-reader label. */
export function describeVisual(v: Visual): string {
  switch (v.type) {
    case 'big':
      return sayArt([v.text, v.caption].filter(Boolean).join(', '));
    case 'dots':
      return plural(v.count, 'dot');
    case 'tenframes':
      return `ten-frame with ${plural(v.count, 'dot')}`;
    case 'addframe':
      return `${v.a} ${v.op === '+' ? 'plus' : 'minus'} ${v.b} in ten-frames`;
    case 'array':
      return `${v.rows} rows of ${v.cols} dots`;
    case 'numberline': {
      const parts = [`number line from ${v.min} to ${v.max}`];
      const arrows = [...(v.mark !== undefined ? [v.mark] : []), ...(v.marks ?? [])];
      if (arrows.length) parts.push(`arrow at ${arrows.join(' and ')}`);
      if (v.jumps?.length) parts.push(`jumps ${v.jumps.map((j) => `from ${j.from} to ${j.to}`).join(', ')}`);
      return parts.join(', ');
    }
    case 'row':
      return sayArt(v.items.join(' '));
    case 'word':
      return v.parts.map((p) => (p.startsWith('_') ? 'blank' : p)).join(' ');
    case 'flash':
      return v.word;
    case 'equation':
      return v.text.replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/\?/g, ' what ');
    case 'objects':
      return sayArt(v.emoji.repeat(v.count));
    case 'groups':
      return v.groups.map((g) => `group of ${g.count}`).join(', ');
    case 'blocks':
      return `${v.hundreds} hundreds, ${v.tens} tens, ${v.ones} ones`;
    case 'bond':
      return `number bond: whole ${v.whole}, parts ${v.parts.join(' and ')}`;
    case 'shape':
      return describeShape(v.shape, v.shaded);
    case 'clock':
      return `clock at ${v.hour}:${String(v.minute).padStart(2, '0')}`;
    case 'coins':
      return v.coins.map((c) => (v.show === 'plain' ? coinLook(c) : v.show === 'name' ? c : `${COIN_INFO[c].cents}¢`)).join(', ');
    case 'tokens':
      return plural(v.count, 'counter');
    case 'story':
      return sayArt(v.lines.join(' '));
    case 'scene':
      return v.alt ?? sayArt(
        [...v.items]
          .sort((a, b) => a.x - b.x)
          .map((it) => it.e)
          .join(' '),
      );
  }
}

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case 'big':
      return (
        <div class="v-big">
          <div class={`v-big-text ${visibleLength(visual.text) > 4 ? 'long' : ''}`}><Pic text={visual.text} /></div>
          {visual.caption ? <div class="v-caption"><Pic text={visual.caption} /></div> : null}
        </div>
      );
    case 'dots': {
      const [a, b] = dotsSplit(visual.count, visual.split);
      return b ? (
        <div class="dice-pair" role="img" aria-label={describeVisual(visual)}>
          <Die n={a} />
          <Die n={b} />
        </div>
      ) : (
        <div role="img" aria-label={describeVisual(visual)}>
          <Die n={a} />
        </div>
      );
    }
    case 'tenframes': {
      const frames = Math.ceil(visual.count / 10) || 1;
      return (
        <div class="frames">
          {Array.from({ length: frames }, (_, f) => (
            <Frame filled={Math.min(10, visual.count - f * 10)} />
          ))}
        </div>
      );
    }
    case 'addframe': {
      const { a, b, op } = visual;
      const total = op === '+' ? a + b : a;
      const frames = Math.max(1, Math.ceil(total / 10));
      const colorAt = (i: number) => (op === '+' ? (i < a ? '' : 'alt') : i >= a - b ? 'gone' : '');
      return (
        <div class="frames">
          {Array.from({ length: frames }, (_, f) => (
            <Frame filled={Math.min(10, total - f * 10)} colorAt={(i) => colorAt(i + f * 10)} />
          ))}
        </div>
      );
    }
    case 'array':
      return (
        <div class="array" style={{ gridTemplateColumns: `repeat(${visual.cols}, 1fr)` }}>
          {Array.from({ length: visual.rows * visual.cols }, () => (
            <span class="dot small" />
          ))}
        </div>
      );
    case 'numberline':
      return <NumberLine {...visual} />;
    case 'row':
      return (
        <div class="row-items">
          {visual.items.map((it) => (
            <span class={`row-item ${it === '❓' ? 'q' : ''}`}><Pic text={it} /></span>
          ))}
        </div>
      );
    case 'word':
      return (
        <div class="v-word">
          {visual.emoji ? <div class="v-word-emoji"><Pic text={visual.emoji} /></div> : null}
          <div class="v-word-parts">
            {visual.parts.map((p) => (
              <span class={`part ${p.startsWith('_') ? 'blank' : ''}`}>{p.startsWith('_') ? ' ' : p}</span>
            ))}
          </div>
        </div>
      );
    case 'flash':
      return <div class="v-flash">{visual.word}</div>;
    case 'equation':
      return <div class="v-equation"><Pic text={visual.text} /></div>;
    case 'objects':
      return <TapObjects {...visual} />;
    case 'groups':
      return (
        <div class="groups">
          {visual.groups.map((g) => (
            <div class="group">
              {Array.from({ length: g.count }, () => (
                <span class="obj"><Pic text={g.emoji} /></span>
              ))}
            </div>
          ))}
        </div>
      );
    case 'blocks':
      return <Blocks {...visual} />;
    case 'bond':
      return <Bond {...visual} />;
    case 'shape':
      return <ShapeSvg shape={visual.shape} shaded={visual.shaded} />;
    case 'clock':
      return <Clock hour={visual.hour} minute={visual.minute} />;
    case 'coins':
      return (
        <div class="coins">
          {visual.coins.map((c) => (
            <Coin coin={c} show={visual.show} />
          ))}
        </div>
      );
    case 'tokens':
      return (
        <div class="tokens">
          {Array.from({ length: visual.count }, () => (
            <span class="token"><Pic text={visual.emoji ?? ''} /></span>
          ))}
        </div>
      );
    case 'story':
      return (
        <div class="story">
          {visual.emoji ? <div class="story-emoji"><Pic text={visual.emoji} /></div> : null}
          {visual.lines.map((l) => (
            <p><Pic text={l} /></p>
          ))}
        </div>
      );
    case 'scene':
      return <Scene {...visual} />;
  }
}
