import { useId } from 'preact/hooks';
import { itemOfKind, type WearItem } from './catalog';
import { DEFAULT_LOOK } from './home';
import type { AvatarLook, WearSlot } from './types';
import type { Pose } from './sim';
import './rewards.css';

const INK = '#2b2d42';
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'];

function part(look: AvatarLook, slot: WearSlot): WearItem | undefined {
  return itemOfKind(look[slot], 'wear') ?? itemOfKind(DEFAULT_LOOK[slot], 'wear');
}

/**
 * The child's drawn avatar (paper-doll layers). Animations are pure CSS on the svg groups,
 * driven by the pose class (see rewards.css).
 */
export function AvatarView({ look, size = 120, pose = 'idle', label }: { look: AvatarLook; size?: number; pose?: Pose; label?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const rb = `rb${uid}`;
  const skin = part(look, 'skin')!.color;
  const hc = part(look, 'hairColor')!;
  const hair = hc.style === 'rainbow' ? `url(#${rb})` : hc.color;
  const top = part(look, 'top')!;
  const bottom = part(look, 'bottom')!;
  const shoes = part(look, 'shoes')!;
  const hairStyle = part(look, 'hair')!.style;
  const eyes = part(look, 'eyes')!.style;
  const mouth = part(look, 'mouth')!.style;
  const hat = itemOfKind(look.hat, 'wear');
  const glasses = itemOfKind(look.glasses, 'wear');
  const neck = itemOfKind(look.neck, 'wear');
  const back = itemOfKind(look.back, 'wear');
  const topFill = top.style === 'rainbow' ? `url(#${rb}v)` : top.color;
  const longSleeves = ['long', 'hoodie', 'star', 'super'].includes(top.style);
  const sleeve = longSleeves ? 40 : 16;
  const legFill = ['pants', 'leggings', 'overalls'].includes(bottom.style) ? bottom.color : skin;
  const shorts = bottom.style === 'shorts';
  return (
    <svg
      class={`av pose-${pose}`}
      viewBox="-6 -10 132 212"
      width={size * (132 / 212)}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={rb} x1="0" x2="1" y1="0" y2="0">
          {RAINBOW.map((c, i) => (
            <stop offset={i / (RAINBOW.length - 1)} stop-color={c} />
          ))}
        </linearGradient>
        <linearGradient id={`${rb}v`} x1="0" x2="0" y1="0" y2="1">
          {RAINBOW.map((c, i) => (
            <stop offset={i / (RAINBOW.length - 1)} stop-color={c} />
          ))}
        </linearGradient>
      </defs>
      <ellipse class="av-shadow" cx="60" cy="194" rx="34" ry="6" fill="rgba(0,0,0,0.12)" />
      <g class="av-all">
        {back ? <Back item={back} behind /> : null}
        <HairBack style={hairStyle} fill={hair} />
        {top.style === 'hoodie' ? <path d="M32,96 Q60,70 88,96 Z" fill={top.color} /> : null}
        <g class="av-legs">
          <g class="av-leg av-leg-l">
            <rect x="42" y="134" width="15" height="52" rx="7" fill={legFill} />
            {shorts ? <rect x="41" y="134" width="17" height="20" rx="5" fill={bottom.color} /> : null}
            {bottom.style === 'leggings' ? <Dots xs={[47, 52, 48]} ys={[146, 160, 174]} c={bottom.color2!} /> : null}
            <Shoe item={shoes} x={49} skin={skin} />
          </g>
          <g class="av-leg av-leg-r">
            <rect x="63" y="134" width="15" height="52" rx="7" fill={legFill} />
            {shorts ? <rect x="62" y="134" width="17" height="20" rx="5" fill={bottom.color} /> : null}
            {bottom.style === 'leggings' ? <Dots xs={[68, 73, 69]} ys={[150, 164, 178]} c={bottom.color2!} /> : null}
            <Shoe item={shoes} x={71} skin={skin} />
          </g>
        </g>
        <g class="av-body">
          <path d="M45,91 H75 Q85,91 86,102 L87,141 H33 L34,102 Q35,91 45,91 Z" fill={topFill} />
          <TopDetail item={top} />
          <Bottom item={bottom} />
          {top.style === 'dress' ? (
            <path d="M34,126 H86 L100,164 Q60,172 20,164 Z" fill={top.color} stroke={top.color2} stroke-width="3" />
          ) : null}
          {back?.style === 'backpack' ? (
            <g fill="none" stroke={back.color} stroke-width="5" stroke-linecap="round">
              <path d="M42,93 L40,132" />
              <path d="M78,93 L80,132" />
            </g>
          ) : null}
          {neck ? <Neck item={neck} /> : null}
        </g>
        <g class="av-arm av-arm-l">
          <rect x="24" y="94" width="14" height="44" rx="7" fill={skin} />
          <rect x="24" y="94" width="14" height={sleeve} rx="7" fill={topFill} />
          <circle cx="31" cy="138" r="7.5" fill={skin} />
        </g>
        <g class="av-arm av-arm-r">
          <rect x="82" y="94" width="14" height="44" rx="7" fill={skin} />
          <rect x="82" y="94" width="14" height={sleeve} rx="7" fill={topFill} />
          <circle cx="89" cy="138" r="7.5" fill={skin} />
        </g>
        <g class="av-head">
          <rect x="53" y="80" width="14" height="14" rx="4" fill={skin} />
          <circle cx="27" cy="60" r="7" fill={skin} />
          <circle cx="93" cy="60" r="7" fill={skin} />
          <ellipse cx="60" cy="56" rx="34" ry="32" fill={skin} />
          <ellipse cx="39" cy="70" rx="5.5" ry="3.2" fill="#ff8f8f" opacity="0.45" />
          <ellipse cx="81" cy="70" rx="5.5" ry="3.2" fill="#ff8f8f" opacity="0.45" />
          <Eyes style={pose === 'sleep' ? 'closed' : eyes} />
          <Mouth style={pose === 'sleep' ? 'sleep' : mouth} />
          <HairFront style={hairStyle} fill={hair} />
          {hat ? <Hat item={hat} /> : null}
          {glasses ? <Glasses item={glasses} /> : null}
        </g>
      </g>
    </svg>
  );
}

function Dots({ xs, ys, c }: { xs: number[]; ys: number[]; c: string }) {
  return (
    <>
      {xs.map((x, i) => (
        <circle cx={x} cy={ys[i]} r="2.2" fill={c} />
      ))}
    </>
  );
}

function Shoe({ item, x, skin }: { item: WearItem; x: number; skin: string }) {
  switch (item.style) {
    case 'boot':
      return (
        <>
          <rect x={x - 9} y="166" width="18" height="22" rx="5" fill={item.color} />
          <ellipse cx={x + 1} cy="189" rx="11" ry="6" fill={item.color} />
        </>
      );
    case 'sandal':
      return (
        <>
          <ellipse cx={x} cy="188" rx="10" ry="6" fill={skin} />
          <rect x={x - 10} y="185" width="20" height="4" rx="2" fill={item.color} />
          <rect x={x - 11} y="191" width="22" height="3" rx="1.5" fill={item.color} />
        </>
      );
    case 'light':
      return (
        <>
          <ellipse cx={x} cy="188" rx="11.5" ry="7" fill={item.color} />
          <circle class="av-glow" cx={x - 5} cy="191" r="2" fill={item.color2} />
          <circle class="av-glow b" cx={x + 1} cy="192" r="2" fill={item.color2} />
          <circle class="av-glow" cx={x + 7} cy="191" r="2" fill={item.color2} />
        </>
      );
    default:
      return (
        <>
          <ellipse cx={x} cy="188" rx="11.5" ry="7" fill={item.color} />
          <path d={`M${x - 11},190 H${x + 11}`} stroke={item.color2 ?? '#fff'} stroke-width="2.5" stroke-linecap="round" />
        </>
      );
  }
}

function TopDetail({ item }: { item: WearItem }) {
  switch (item.style) {
    case 'stripes':
      return (
        <g fill={item.color2}>
          {[102, 114, 126].map((y) => (
            <rect x="34" y={y} width="52" height="6" />
          ))}
        </g>
      );
    case 'heart':
      return <path d="M60,124 L50,113 A5.5,5.5 0 0 1 60,106 A5.5,5.5 0 0 1 70,113 Z" fill={item.color2} />;
    case 'jersey':
      return (
        <text x="60" y="128" text-anchor="middle" font-size="24" font-weight="900" fill={item.color2} font-family="system-ui, sans-serif">
          7
        </text>
      );
    case 'star':
      return <Star cx={60} cy={114} r={11} fill={item.color2!} />;
    case 'hoodie':
      return <rect x="46" y="120" width="28" height="12" rx="5" fill="rgba(0,0,0,0.12)" />;
    case 'super':
      return (
        <>
          <circle cx="60" cy="110" r="10" fill={item.color2} />
          <Star cx={60} cy={110} r={6.5} fill={item.color} />
          <rect x="34" y="132" width="52" height="6" fill={item.color2} />
        </>
      );
    default:
      return null;
  }
}

function Bottom({ item }: { item: WearItem }) {
  switch (item.style) {
    case 'skirt':
      return <path d="M35,128 H85 L94,158 Q60,164 26,158 Z" fill={item.color} />;
    case 'polka':
      return (
        <>
          <path d="M35,128 H85 L94,158 Q60,164 26,158 Z" fill={item.color} />
          <Dots xs={[44, 60, 76, 36, 52, 68, 84]} ys={[136, 136, 136, 150, 150, 150, 150]} c={item.color2!} />
        </>
      );
    case 'tutu':
      return (
        <>
          <path d="M35,128 H85 L104,150 L92,147 L86,156 L76,148 L68,158 L60,149 L52,158 L44,148 L34,156 L28,147 L16,150 Z" fill={item.color} />
          <path d="M35,128 H85 L96,144 H24 Z" fill="#fff" opacity="0.35" />
        </>
      );
    case 'overalls':
      return (
        <>
          <rect x="34" y="128" width="52" height="14" fill={item.color} />
          <rect x="45" y="106" width="30" height="26" rx="3" fill={item.color} />
          <path d="M45,108 L40,92 M75,108 L80,92" stroke={item.color} stroke-width="5" stroke-linecap="round" />
          <circle cx="49" cy="110" r="2" fill="#ffd447" />
          <circle cx="71" cy="110" r="2" fill="#ffd447" />
        </>
      );
    default:
      return <rect x="34" y="130" width="52" height="12" rx="3" fill={item.color} />;
  }
}

function Star({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} />;
}

function Eyes({ style }: { style: string }) {
  const at = [46, 74];
  switch (style) {
    case 'closed':
      return (
        <g fill="none" stroke={INK} stroke-width="2.6" stroke-linecap="round">
          {at.map((x) => (
            <path d={`M${x - 5},60 Q${x},65 ${x + 5},60`} />
          ))}
        </g>
      );
    case 'happy':
      return (
        <g fill="none" stroke={INK} stroke-width="3" stroke-linecap="round">
          {at.map((x) => (
            <path d={`M${x - 5},62 Q${x},54 ${x + 5},62`} />
          ))}
        </g>
      );
    case 'dot':
      return (
        <g fill={INK}>
          {at.map((x) => (
            <ellipse cx={x} cy="59" rx="3.6" ry="4.4" />
          ))}
        </g>
      );
    default:
      return (
        <g>
          {at.map((x) => (
            <>
              <circle cx={x} cy="59" r="6.5" fill="#fff" />
              <circle cx={x} cy="60" r="4.2" fill={INK} />
              <circle cx={x + 1.6} cy="58" r="1.5" fill="#fff" />
              {style === 'lashes' ? (
                <path d={`M${x - 6},55 l-3,-3 M${x + 6},55 l3,-3 M${x},52.5 v-3.5`} stroke={INK} stroke-width="1.8" stroke-linecap="round" />
              ) : null}
            </>
          ))}
        </g>
      );
  }
}

function Mouth({ style }: { style: string }) {
  switch (style) {
    case 'sleep':
      return <ellipse cx="60" cy="74" rx="3" ry="2" fill="#7a2a2a" />;
    case 'grin':
      return (
        <>
          <path d="M49,70 Q60,86 71,70 Z" fill="#7a2a2a" />
          <path d="M51,71 H69 L67,74 H53 Z" fill="#fff" />
        </>
      );
    case 'open':
      return <ellipse cx="60" cy="75" rx="5.5" ry="4.5" fill="#7a2a2a" />;
    case 'tongue':
      return (
        <>
          <path d="M51,71 Q60,80 69,71" fill="none" stroke={INK} stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="63" cy="77" rx="4" ry="4.5" fill="#ff7a9a" />
        </>
      );
    default:
      return <path d="M51,71 Q60,80 69,71" fill="none" stroke={INK} stroke-width="2.8" stroke-linecap="round" />;
  }
}

function HairBack({ style, fill }: { style: string; fill: string }) {
  switch (style) {
    case 'long':
      return <path d="M24,56 Q20,112 34,118 H86 Q100,112 96,56 Z" fill={fill} />;
    case 'bob':
      return <path d="M23,56 Q20,90 34,90 H86 Q100,90 97,56 Z" fill={fill} />;
    case 'afro':
      return <circle cx="60" cy="48" r="45" fill={fill} />;
    case 'buns':
      return (
        <>
          <circle cx="31" cy="25" r="13" fill={fill} />
          <circle cx="89" cy="25" r="13" fill={fill} />
        </>
      );
    case 'ponytail':
      return (
        <>
          <circle cx="97" cy="44" r="11" fill={fill} />
          <ellipse cx="102" cy="70" rx="9" ry="20" fill={fill} />
        </>
      );
    case 'pigtails':
      return (
        <>
          <ellipse cx="17" cy="66" rx="11" ry="17" fill={fill} />
          <ellipse cx="103" cy="66" rx="11" ry="17" fill={fill} />
        </>
      );
    case 'curly':
      return (
        <g fill={fill}>
          {[
            [26, 62],
            [24, 46],
            [94, 62],
            [96, 46],
            [28, 76],
            [92, 76],
          ].map(([x, y]) => (
            <circle cx={x} cy={y} r="11" />
          ))}
        </g>
      );
    default:
      return null;
  }
}

function HairFront({ style, fill }: { style: string; fill: string }) {
  switch (style) {
    case 'none':
      return null;
    case 'short':
      return <path d="M25,60 C23,30 42,19 60,19 C80,19 97,30 95,60 C91,46 85,40 77,40 C70,46 60,46 52,42 C42,42 30,46 25,60 Z" fill={fill} />;
    case 'buns':
      return <path d="M26,56 C26,30 44,21 60,21 C76,21 94,30 94,56 C88,41 76,35 60,35 C44,35 32,41 26,56 Z" fill={fill} />;
    case 'spiky':
      return <path d="M25,58 L26,32 L35,38 L38,16 L49,30 L58,8 L67,28 L78,14 L81,34 L92,26 L95,58 C88,44 76,40 60,40 C44,40 32,44 25,58 Z" fill={fill} />;
    case 'mohawk':
      return <path d="M50,40 L46,6 L56,16 L60,0 L66,16 L76,6 L72,40 Q61,44 50,40 Z" fill={fill} />;
    case 'curly':
    case 'afro':
      return (
        <g fill={fill}>
          <path d="M27,54 C27,30 44,22 60,22 C76,22 93,30 93,54 C86,42 74,38 60,38 C46,38 34,42 27,54 Z" />
          {[
            [33, 42],
            [41, 31],
            [53, 25],
            [67, 25],
            [79, 31],
            [87, 42],
          ].map(([x, y]) => (
            <circle cx={x} cy={y} r="10" />
          ))}
        </g>
      );
    case 'braids':
      return (
        <g fill={fill}>
          <path d="M25,62 C23,28 44,20 60,20 C78,20 97,28 95,62 C92,44 74,34 60,34 C46,34 28,44 25,62 Z" />
          {[76, 88, 100, 112].map((y) => (
            <>
              <circle cx="25" cy={y} r="6.5" />
              <circle cx="95" cy={y} r="6.5" />
            </>
          ))}
        </g>
      );
    default:
      // long, bob, ponytail, pigtails: side-swept fringe
      return <path d="M25,62 C23,28 44,19 60,19 C78,19 97,28 95,62 C93,44 78,35 63,33 C54,40 40,43 25,62 Z" fill={fill} />;
  }
}

function Hat({ item }: { item: WearItem }) {
  const c = item.color;
  const c2 = item.color2 ?? '#fff';
  switch (item.style) {
    case 'bow':
      return (
        <g transform="translate(80 26) rotate(15)">
          <path d="M0,0 L-16,-9 L-16,9 Z M0,0 L16,-9 L16,9 Z" fill={c} />
          <circle r="4.5" fill={c} stroke="#fff" stroke-width="1.5" />
        </g>
      );
    case 'flower':
      return (
        <g transform="translate(82 30)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle cx={Math.cos((a * Math.PI) / 180) * 7} cy={Math.sin((a * Math.PI) / 180) * 7} r="5.5" fill="#fff" />
          ))}
          <circle r="5" fill={c} />
        </g>
      );
    case 'cap':
      return (
        <>
          <path d="M25,42 C27,12 93,12 95,42 Z" fill={c} />
          <path d="M60,38 H108 Q108,46 98,46 H60 Z" fill={c} />
          <circle cx="60" cy="16" r="3" fill="#fff" />
        </>
      );
    case 'beanie':
      return (
        <>
          <path d="M24,46 C24,6 96,6 96,46 Z" fill={c} />
          <rect x="22" y="38" width="76" height="12" rx="6" fill={c} stroke="rgba(0,0,0,0.12)" stroke-width="2" />
          <circle cx="60" cy="8" r="7" fill="#fff" />
        </>
      );
    case 'party':
      return (
        <>
          <path d="M44,28 L60,-8 L76,28 Z" fill={c} />
          <circle cx="54" cy="16" r="2.5" fill={c2} />
          <circle cx="64" cy="8" r="2.5" fill={c2} />
          <circle cx="66" cy="22" r="2.5" fill={c2} />
          <circle cx="60" cy="-9" r="5" fill={c2} />
        </>
      );
    case 'cat':
      return (
        <>
          <path d="M30,36 L32,8 L52,26 Z M90,36 L88,8 L68,26 Z" fill={c} />
          <path d="M35,30 L36,16 L46,26 Z M85,30 L84,16 L74,26 Z" fill={c2} />
        </>
      );
    case 'bunny':
      return (
        <>
          <ellipse cx="46" cy="6" rx="8" ry="24" fill={c} transform="rotate(-10 46 6)" />
          <ellipse cx="74" cy="6" rx="8" ry="24" fill={c} transform="rotate(10 74 6)" />
          <ellipse cx="46" cy="8" rx="4" ry="16" fill={c2} transform="rotate(-10 46 8)" />
          <ellipse cx="74" cy="8" rx="4" ry="16" fill={c2} transform="rotate(10 74 8)" />
        </>
      );
    case 'tiara':
      return (
        <>
          <path d="M38,28 L44,16 L52,24 L60,10 L68,24 L76,16 L82,28 Z" fill={c} stroke="#9aa6d6" stroke-width="1.5" />
          <circle cx="60" cy="20" r="3.5" fill={c2} />
        </>
      );
    case 'crown':
      return (
        <>
          <path d="M36,30 L38,4 L49,18 L60,0 L71,18 L82,4 L84,30 Z" fill={c} stroke="#e0a800" stroke-width="1.5" />
          <circle cx="60" cy="22" r="3.5" fill={c2} />
          <circle cx="46" cy="24" r="2.5" fill="#4f9dff" />
          <circle cx="74" cy="24" r="2.5" fill="#3fc47e" />
        </>
      );
    default:
      return null;
  }
}

function Glasses({ item }: { item: WearItem }) {
  const c = item.color;
  switch (item.style) {
    case 'sun':
      return (
        <g>
          <rect x="35" y="52" width="22" height="15" rx="6" fill={c} />
          <rect x="63" y="52" width="22" height="15" rx="6" fill={c} />
          <path d="M57,57 H63" stroke={c} stroke-width="3" />
          <path d="M39,56 L44,56" stroke="#fff" stroke-width="2" opacity="0.6" stroke-linecap="round" />
        </g>
      );
    case 'heart':
      return (
        <g fill={c} opacity="0.92">
          {[46, 74].map((x) => (
            <path d={`M${x},69 L${x - 10},58 A5.5,5.5 0 0 1 ${x},51 A5.5,5.5 0 0 1 ${x + 10},58 Z`} />
          ))}
          <path d="M56,56 H64" stroke={c} stroke-width="3" />
        </g>
      );
    case 'star':
      return (
        <g>
          <Star cx={46} cy={59} r={12} fill={c} />
          <Star cx={74} cy={59} r={12} fill={c} />
          <path d="M56,57 H64" stroke={c} stroke-width="3" />
        </g>
      );
    default:
      return (
        <g fill="none" stroke={c} stroke-width="2.6">
          <circle cx="46" cy="59" r="9.5" />
          <circle cx="74" cy="59" r="9.5" />
          <path d="M55.5,58 Q60,55 64.5,58" />
        </g>
      );
  }
}

function Neck({ item }: { item: WearItem }) {
  switch (item.style) {
    case 'bowtie':
      return <path d="M60,96 L50,90 L50,102 Z M60,96 L70,90 L70,102 Z" fill={item.color} />;
    case 'scarf':
      return (
        <>
          <rect x="42" y="86" width="36" height="11" rx="5.5" fill={item.color} />
          <rect x="64" y="92" width="10" height="26" rx="4" fill={item.color} />
          <rect x="64" y="104" width="10" height="4" fill={item.color2} />
        </>
      );
    default:
      return (
        <g>
          <path d="M46,92 Q60,108 74,92" fill="none" stroke={item.color} stroke-width="2" />
          <circle cx="60" cy="100" r="4" fill={item.color2} />
        </g>
      );
  }
}

function Back({ item }: { item: WearItem; behind: boolean }) {
  switch (item.style) {
    case 'cape':
      return <path class="av-cape" d="M38,92 L18,180 Q60,188 102,180 L82,92 Z" fill={item.color} />;
    case 'wings':
      return (
        <g class="av-wings" opacity="0.85">
          <ellipse cx="22" cy="104" rx="20" ry="26" fill={item.color} transform="rotate(-20 22 104)" />
          <ellipse cx="98" cy="104" rx="20" ry="26" fill={item.color} transform="rotate(20 98 104)" />
          <ellipse cx="28" cy="132" rx="12" ry="15" fill={item.color2} transform="rotate(20 28 132)" />
          <ellipse cx="92" cy="132" rx="12" ry="15" fill={item.color2} transform="rotate(-20 92 132)" />
        </g>
      );
    default:
      return <rect x="28" y="98" width="64" height="40" rx="10" fill={item.color} />;
  }
}

/** Round head-and-shoulders badge of the avatar. */
export function AvatarHead({ look, size = 44 }: { look: AvatarLook; size?: number }) {
  return (
    <span class="rw-head" style={{ width: `${size}px`, height: `${size}px` }}>
      <AvatarView look={look} size={size * 2.1} pose="idle" />
    </span>
  );
}
