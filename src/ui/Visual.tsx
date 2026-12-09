import type { Visual } from '../engine/types';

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
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
};

function NumberLine({ min, max, step, labels, mark }: Extract<Visual, { type: 'numberline' }>) {
  const W = 320;
  const pad = 20;
  const x = (v: number) => pad + ((v - min) / (max - min)) * (W - pad * 2);
  const ticks = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  return (
    <svg class="numberline" viewBox={`0 0 ${W} 80`} role="img" aria-label={`Number line from ${min} to ${max}`}>
      <line x1={pad} y1={40} x2={W - pad} y2={40} stroke="currentColor" stroke-width="3" />
      {ticks.map((v) => (
        <line x1={x(v)} y1={labels.includes(v) ? 30 : 34} x2={x(v)} y2={labels.includes(v) ? 50 : 46} stroke="currentColor" stroke-width="2" />
      ))}
      {labels.map((v) => (
        <text x={x(v)} y={70} text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">
          {v}
        </text>
      ))}
      <path d={`M ${x(mark)} 32 l -8 -14 h 16 z`} fill="#ff5b5b" />
    </svg>
  );
}

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case 'big':
      return (
        <div class="v-big">
          <div class={`v-big-text ${[...visual.text].length > 4 ? 'long' : ''}`}>{visual.text}</div>
          {visual.caption ? <div class="v-caption">{visual.caption}</div> : null}
        </div>
      );
    case 'dots':
      return (
        <div class="dice">
          {Array.from({ length: 9 }, (_, i) => (
            <span class="cell">{DICE[visual.count]?.includes(i) ? <span class="dot" /> : null}</span>
          ))}
        </div>
      );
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
            <span class={`row-item ${it === '❓' ? 'q' : ''}`}>{it}</span>
          ))}
        </div>
      );
    case 'word':
      return (
        <div class="v-word">
          {visual.emoji ? <div class="v-word-emoji">{visual.emoji}</div> : null}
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
      return <div class="v-equation">{visual.text}</div>;
  }
}
