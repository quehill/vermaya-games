import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { Emoji } from '../ui/Pic';
import { AvatarView } from './Avatar';
import { ROOMS, itemOfKind, roomItemFor } from './catalog';
import { missingFor } from './home';
import { FLOOR_H, FLOOR_STRIP, GROUND_H, ROOF_H, computeLayout, floorTop, floorY, spotsOf, type Cell, type Layout } from './layout';
import { createSim, stepSim, syncWorld, type Pose, type SimState, type World } from './sim';
import type { HomeState, RoomId } from './types';

const AV_H = 104;
const AV_W = AV_H * (132 / 212);
const ITEM = 58;
const TICK = 0.1;

export interface HouseHandle {
  zoom(f: number): void;
  center(): void;
}

interface Props {
  home: HomeState;
  decorate: boolean;
  onSlot?: (room: RoomId, slot: number) => void;
  onRoomStyle?: (room: RoomId) => void;
  onLocked?: (room: RoomId) => void;
  handle?: { current: HouseHandle | null };
}

export function HouseView({ home, decorate, onSlot, onRoomStyle, onLocked, handle }: Props) {
  const layout = useMemo(() => computeLayout(home), [home.expansions, home.rooms]);
  const world = useMemo<World>(() => {
    const pet = itemOfKind(home.pet, 'pet');
    return { layout, spots: spotsOf(home, layout), pet: pet ? { slow: pet.slow, flies: pet.flies } : null };
  }, [layout, home.rooms, home.pet]);

  const vpRef = useRef<HTMLDivElement>(null);
  const worldEl = useRef<HTMLDivElement>(null);
  const avEl = useRef<HTMLDivElement>(null);
  const petEl = useRef<HTMLDivElement>(null);
  const worldRef = useRef(world);
  worldRef.current = world;
  const simRef = useRef<SimState | null>(null);
  if (!simRef.current) simRef.current = createSim(world, Math.random);

  const [avUi, setAvUi] = useState<AvatarUi>(() => avatarUi(simRef.current!));
  const [petUi, setPetUi] = useState<PetUi | null>(() => petUiOf(simRef.current!));
  const lastAv = useRef('');
  const lastPet = useRef('');

  // Keep the sim valid when the house changes.
  useEffect(() => {
    if (simRef.current) syncWorld(simRef.current, world);
  }, [world]);

  // Simulation loop: steps ~10x a second; CSS transitions smooth the movement.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      acc += Math.min(0.5, (now - last) / 1000);
      last = now;
      if (acc < TICK) return;
      const s = stepSim(simRef.current!, acc, worldRef.current, Math.random);
      acc = 0;
      place(avEl.current, s.avatar.me.x - AV_W / 2, s.avatar.me.y - AV_H);
      const a = avatarUi(s);
      const ak = JSON.stringify(a);
      if (ak !== lastAv.current) {
        lastAv.current = ak;
        setAvUi(a);
      }
      const p = petUiOf(s);
      if (s.pet) place(petEl.current, s.pet.me.x - 24, s.pet.me.y - 48);
      const pk = JSON.stringify(p);
      if (pk !== lastPet.current) {
        lastPet.current = pk;
        setPetUi(p);
      }
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible') {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const pz = usePanZoom(vpRef, worldEl, layout, () => {
    const a = simRef.current!.avatar.me;
    return { x: a.x, y: a.y - AV_H / 2 };
  });
  if (handle) handle.current = pz;

  const sim = simRef.current!;
  const petItem = itemOfKind(home.pet, 'pet');
  const petWear = itemOfKind(home.petWear, 'petwear');
  const top = layout.floors - 1;

  return (
    <div class={`hv ${decorate ? 'decorating' : ''}`} ref={vpRef} {...pz.handlers}>
      <div class="hv-world" ref={worldEl} style={{ width: `${layout.width}px`, height: `${layout.height}px` }}>
        <div class="hv-ground" style={{ top: `${ROOF_H + layout.floors * FLOOR_H}px`, height: `${GROUND_H}px` }} />
        <Roof layout={layout} />
        {layout.stairs ? <Stairs layout={layout} /> : null}
        {layout.cells.map((c) => (
          <RoomView
            key={c.room}
            cell={c}
            home={home}
            decorate={decorate}
            topFloor={c.floor === top}
            onSlot={onSlot}
            onRoomStyle={onRoomStyle}
            onLocked={onLocked}
          />
        ))}
        <div class={`hv-actor av-${avUi.pose}`} ref={avEl} style={{ width: `${AV_W}px`, height: `${AV_H}px`, transform: at(sim.avatar.me.x - AV_W / 2, sim.avatar.me.y - AV_H) }}>
          <div class={`hv-av pose-${avUi.pose}`}>
            <div class="hv-flip" style={{ transform: `scaleX(${avUi.facing})` }}>
              <AvatarView look={home.look} size={AV_H} pose={avUi.pose} />
              {avUi.hold ? (
                <span class="hv-hold">
                  <Emoji e={avUi.hold} />
                </span>
              ) : null}
            </div>
          </div>
          {avUi.bubble ? <Bubble text={avUi.bubble} key={avUi.bubble} /> : null}
        </div>
        {petItem && petUi ? (
          <div class="hv-actor hv-petbox" ref={petEl} style={sim.pet ? { transform: at(sim.pet.me.x - 24, sim.pet.me.y - 48) } : undefined}>
            <div class={`hv-pet mode-${petUi.mode} ${petItem.flies ? 'flies' : ''}`}>
              <div class="hv-hop">
                <div class="hv-flip" style={{ transform: `scaleX(${-petUi.facing})` }}>
                  <Emoji e={petItem.emoji} />
                </div>
              </div>
              {petWear ? (
                <span class="hv-petwear">
                  <Emoji e={petWear.emoji} />
                </span>
              ) : null}
            </div>
            {petUi.bubble ? <Bubble text={petUi.bubble} small key={petUi.bubble} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface AvatarUi {
  pose: Pose;
  facing: 1 | -1;
  bubble: string | null;
  hold: string | null;
}

interface PetUi {
  mode: string;
  facing: 1 | -1;
  bubble: string | null;
}

function avatarUi(s: SimState): AvatarUi {
  const a = s.avatar;
  return { pose: a.pose, facing: a.me.facing, bubble: a.bubble, hold: a.hold };
}

function petUiOf(s: SimState): PetUi | null {
  const p = s.pet;
  if (!p) return null;
  const moving = p.me.path.length > 0;
  return { mode: moving ? 'walk' : p.mode, facing: p.me.facing, bubble: p.bubble };
}

const at = (x: number, y: number) => `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;

function place(el: HTMLElement | null, x: number, y: number) {
  if (el) el.style.transform = at(x, y);
}

function Bubble({ text, small }: { text: string; small?: boolean }) {
  const thought = text.startsWith('💭');
  const e = thought ? text.slice('💭'.length) : text;
  return (
    <div class={`hv-bubble ${thought ? 'thought' : ''} ${small ? 'small' : ''}`} aria-hidden="true">
      <Emoji e={e} />
    </div>
  );
}

function RoomView({
  cell,
  home,
  decorate,
  topFloor,
  onSlot,
  onRoomStyle,
  onLocked,
}: {
  cell: Cell;
  home: HomeState;
  decorate: boolean;
  topFloor: boolean;
  onSlot?: (room: RoomId, slot: number) => void;
  onRoomStyle?: (room: RoomId) => void;
  onLocked?: (room: RoomId) => void;
}) {
  const def = ROOMS[cell.room];
  const box: JSX.CSSProperties = { left: `${cell.x}px`, top: `${cell.top}px`, width: `${cell.w}px`, height: `${cell.h}px` };
  if (!cell.unlocked) {
    const ri = roomItemFor(cell.room);
    const ready = !missingFor(home, cell.room).length;
    return (
      <button class={`hv-room locked ${def.outdoor ? 'outdoor' : ''}`} style={box} onClick={() => onLocked?.(cell.room)} aria-label={`${def.name}: not built yet`}>
        <span class="hv-lock">
          <Emoji e={def.emoji} />
          <b>{def.name}</b>
          {ri && ready ? <small>⭐ {ri.price}</small> : null}
        </span>
      </button>
    );
  }
  const rs = home.rooms[cell.room]!;
  const wall = itemOfKind(rs.wall, 'wallpaper');
  const floor = itemOfKind(rs.floor, 'floor');
  return (
    <div class={`hv-room ${def.outdoor ? 'outdoor' : ''} ${topFloor ? 'top' : ''}`} style={box}>
      {!def.outdoor ? <div class="hv-wall" style={{ background: wall?.css }} /> : <Fence />}
      <div class="hv-floor" style={{ background: floor?.css, height: `${FLOOR_STRIP}px` }} />
      <span class="hv-label">{def.name}</span>
      {def.slots.map((sd, i) => {
        const it = itemOfKind(rs.slots[i], 'furniture');
        const left = sd.x * cell.w;
        const pos: JSX.CSSProperties =
          sd.place === 'wall' ? { left: `${left}px`, top: '44px' } : { left: `${left}px`, bottom: `${FLOOR_STRIP / 2}px` };
        return (
          <>
            {it ? (
              it.rug ? (
                <span class="hv-rug" style={{ left: `${left}px`, bottom: `${FLOOR_STRIP / 2 - 6}px`, background: it.rug }} />
              ) : (
                <span class={`hv-item ${sd.place}`} style={{ ...pos, fontSize: `${(ITEM * (it.size ?? 1)) / 1.15}px` }}>
                  <Emoji e={it.emoji} />
                </span>
              )
            ) : null}
            {decorate ? (
              <button
                class={`hv-slot ${sd.place} ${it ? 'full' : ''}`}
                style={sd.place === 'wall' ? { left: `${left}px`, top: '44px' } : { left: `${left}px`, bottom: `${FLOOR_STRIP / 2 + 4}px` }}
                onClick={() => onSlot?.(cell.room, i)}
                aria-label={it ? `${it.name} in the ${def.name}. Change it` : `Empty ${sd.place} spot in the ${def.name}`}
              >
                {it ? '' : '+'}
              </button>
            ) : null}
          </>
        );
      })}
      {decorate && !def.outdoor ? (
        <button class="hv-paint" onClick={() => onRoomStyle?.(cell.room)} aria-label={`Walls and floor of the ${def.name}`}>
          <Emoji e="🎨" />
        </button>
      ) : null}
    </div>
  );
}

function Fence() {
  return <div class="hv-fence" />;
}

function Roof({ layout }: { layout: Layout }) {
  const top = layout.floors - 1;
  const topCells = layout.cells.filter((c) => c.floor === top && c.room !== 'garden');
  const left = Math.min(...topCells.map((c) => c.x), layout.stairs ? layout.stairs.x : Infinity);
  const right = Math.max(...topCells.map((c) => c.x + c.w));
  const y = floorTop(layout, top);
  const lower = layout.floors > 1 ? layout.cells.filter((c) => c.floor === 0 && c.room !== 'garden' && c.x >= right) : [];
  return (
    <svg class="hv-roof" width={layout.width} height={layout.height} aria-hidden="true">
      <path d={`M${left - 26},${y + 4} L${(left + right) / 2},${y - ROOF_H + 18} L${right + 26},${y + 4} Z`} fill="#e86f5a" stroke="#c4513f" stroke-width="6" stroke-linejoin="round" />
      <circle cx={(left + right) / 2} cy={y - ROOF_H / 2 + 14} r="16" fill="#fff3dc" stroke="#c4513f" stroke-width="5" />
      {lower.map((c) => (
        <rect x={c.x - 8} y={c.top - 16} width={c.w + 16} height="20" rx="6" fill="#e86f5a" stroke="#c4513f" stroke-width="5" />
      ))}
    </svg>
  );
}

function Stairs({ layout }: { layout: Layout }) {
  const s = layout.stairs!;
  const y0 = floorY(layout, 0);
  const y1 = floorY(layout, 1);
  const top = floorTop(layout, 1);
  const x0 = s.w - 18;
  const x1 = 22;
  const n = 11;
  const pts: string[] = [`${x0 + 18},${y0 - top + 14}`];
  for (let i = 0; i <= n; i++) {
    const x = x0 - ((x0 - x1) * i) / n;
    const y = y0 - top - ((y0 - y1) * i) / n;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`, `${(x - (x0 - x1) / n).toFixed(1)},${y.toFixed(1)}`);
  }
  pts.push(`0,${y1 - top}`, `0,${y0 - top + 14}`);
  return (
    <div class="hv-stairs" style={{ left: `${s.x}px`, top: `${top}px`, width: `${s.w}px`, height: `${2 * FLOOR_H}px` }}>
      <svg width={s.w} height={2 * FLOOR_H} aria-hidden="true">
        <polygon points={pts.join(' ')} fill="#c98f5a" stroke="#a8703f" stroke-width="3" stroke-linejoin="round" />
        <rect x="0" y={y1 - top - 4} width="46" height={FLOOR_STRIP} fill="#c98f5a" />
      </svg>
    </div>
  );
}

// ---------- Pan & zoom ----------

const MAX_ZOOM = 2.5;

function usePanZoom(
  vpRef: { current: HTMLDivElement | null },
  worldEl: { current: HTMLDivElement | null },
  layout: Layout,
  focus: () => { x: number; y: number },
) {
  const view = useRef({ x: 0, y: 0, s: 1, ready: false });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ sx: 0, sy: 0, vx: 0, vy: 0, dist: 0, s0: 1, moved: false });
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const minScale = () => {
    const vp = vpRef.current;
    if (!vp) return 0.3;
    const L = layoutRef.current;
    return Math.min(1, vp.clientWidth / L.width, vp.clientHeight / L.height);
  };

  const apply = () => {
    const vp = vpRef.current;
    const el = worldEl.current;
    if (!vp || !el) return;
    const v = view.current;
    const L = layoutRef.current;
    v.s = Math.max(minScale(), Math.min(MAX_ZOOM, v.s));
    const W = L.width * v.s;
    const H = L.height * v.s;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    v.x = W <= vw ? (vw - W) / 2 : Math.min(0, Math.max(vw - W, v.x));
    // A house shorter than the view sits on the bottom edge (sky above).
    v.y = H <= vh ? vh - H : Math.min(0, Math.max(vh - H, v.y));
    el.style.transform = `translate3d(${v.x}px,${v.y}px,0) scale(${v.s})`;
  };

  const zoomAt = (px: number, py: number, factor: number) => {
    const v = view.current;
    const s2 = Math.max(minScale(), Math.min(MAX_ZOOM, v.s * factor));
    v.x = px - (px - v.x) * (s2 / v.s);
    v.y = py - (py - v.y) * (s2 / v.s);
    v.s = s2;
    apply();
  };

  const center = () => {
    const vp = vpRef.current;
    if (!vp) return;
    const f = focus();
    const v = view.current;
    v.x = vp.clientWidth / 2 - f.x * v.s;
    v.y = vp.clientHeight / 2 - f.y * v.s;
    apply();
  };

  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    if (!view.current.ready) {
      view.current.ready = true;
      view.current.s = Math.min(1.3, vp.clientWidth / 380, vp.clientHeight / (FLOOR_H * 1.5));
      center();
    } else apply();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => apply()) : null;
    ro?.observe(vp);
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015));
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      ro?.disconnect();
      vp.removeEventListener('wheel', onWheel);
    };
  }, [layout]);

  const local = (e: PointerEvent) => {
    const r = vpRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const startGesture = () => {
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    const v = view.current;
    if (pts.length === 1) {
      g.sx = pts[0].x;
      g.sy = pts[0].y;
    } else if (pts.length >= 2) {
      g.sx = (pts[0].x + pts[1].x) / 2;
      g.sy = (pts[0].y + pts[1].y) / 2;
      g.dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      g.s0 = v.s;
    }
    g.vx = v.x;
    g.vy = v.y;
  };

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      if (pointers.current.size === 0) gesture.current.moved = false;
      pointers.current.set(e.pointerId, local(e));
      startGesture();
    },
    onPointerMove: (e: PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.set(e.pointerId, local(e));
      const pts = [...pointers.current.values()];
      const g = gesture.current;
      const v = view.current;
      if (pts.length === 1) {
        const dx = pts[0].x - g.sx;
        const dy = pts[0].y - g.sy;
        if (!g.moved && Math.hypot(dx, dy) < 8) return;
        if (!g.moved) {
          g.moved = true;
          try {
            vpRef.current?.setPointerCapture(e.pointerId);
          } catch {
            // Pointer already gone.
          }
        }
        v.x = g.vx + dx;
        v.y = g.vy + dy;
        apply();
      } else {
        g.moved = true;
        const mx = (pts[0].x + pts[1].x) / 2;
        const my = (pts[0].y + pts[1].y) / 2;
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const s2 = Math.max(minScale(), Math.min(MAX_ZOOM, (g.s0 * d) / g.dist));
        // Keep the world point under the start midpoint under the current midpoint.
        const wx = (g.sx - g.vx) / g.s0;
        const wy = (g.sy - g.vy) / g.s0;
        v.s = s2;
        v.x = mx - wx * s2;
        v.y = my - wy * s2;
        apply();
      }
    },
    onPointerUp: (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      startGesture();
    },
    onPointerCancel: (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      startGesture();
    },
    onClickCapture: (e: MouseEvent) => {
      if (gesture.current.moved) {
        e.stopPropagation();
        e.preventDefault();
        gesture.current.moved = false;
      }
    },
  };

  return {
    handlers,
    zoom: (f: number) => {
      const vp = vpRef.current;
      if (vp) zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, f);
    },
    center,
  };
}
