import type { Cut, ShapeName } from '../engine/types';

// Shape outlines and the parts they can be cut into, as plain polygons on a 100×100 grid.
// Kept free of UI code so tests can check that "equal" cuts really have equal areas.

export type Pt = [number, number];

export const SHAPE_POINTS: Partial<Record<ShapeName, Pt[]>> = {
  square: [[15, 15], [85, 15], [85, 85], [15, 85]],
  triangle: [[50, 10], [92, 88], [8, 88]],
  rectangle: [[5, 28], [95, 28], [95, 72], [5, 72]],
  pentagon: [[50, 8], [92, 39], [76, 90], [24, 90], [8, 39]],
  hexagon: [[27, 10], [73, 10], [96, 50], [73, 90], [27, 90], [4, 50]],
  rhombus: [[50, 5], [85, 50], [50, 95], [15, 50]],
  trapezoid: [[30, 22], [70, 22], [95, 80], [5, 80]],
  octagon: [[33, 6], [67, 6], [94, 33], [94, 67], [67, 94], [33, 94], [6, 67], [6, 33]],
};

const ellipse = (rx: number, ry: number, n = 120): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return [50 + rx * Math.cos(a), 50 + ry * Math.sin(a)];
  });

export function outline(shape: ShapeName): Pt[] {
  if (shape === 'circle') return ellipse(42, 42);
  if (shape === 'oval') return ellipse(46, 30);
  return SHAPE_POINTS[shape]!;
}

/** Keeps the part of a convex polygon where a·x + b·y ≤ c (Sutherland–Hodgman). */
function clip(poly: Pt[], a: number, b: number, c: number): Pt[] {
  const out: Pt[] = [];
  const inside = (p: Pt) => a * p[0] + b * p[1] <= c + 1e-9;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const pin = inside(p);
    const qin = inside(q);
    if (pin) out.push(p);
    if (pin !== qin) {
      const t = (c - a * p[0] - b * p[1]) / (a * (q[0] - p[0]) + b * (q[1] - p[1]));
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}

/** Cuts a polygon into slabs at the given x (or y) positions. */
function slabs(poly: Pt[], cuts: number[], axis: 0 | 1): Pt[][] {
  const [a, b] = axis === 0 ? [1, 0] : [0, 1];
  const edges = [-Infinity, ...cuts, Infinity];
  const out: Pt[][] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    let p = poly;
    if (edges[i] > -Infinity) p = clip(p, -a, -b, -edges[i]);
    if (edges[i + 1] < Infinity) p = clip(p, a, b, edges[i + 1]);
    if (p.length >= 3) out.push(p);
  }
  return out;
}

/** Triangles from a point to each edge of a polygon (a "fan"). */
const fan = (p: Pt, verts: Pt[]): Pt[][] => verts.map((v, i) => [p, v, verts[(i + 1) % verts.length]]);

// Not-equal part sizes, chosen so the difference is easy to see.
const UNEVEN: Record<number, number[]> = {
  2: [0.66, 0.34],
  3: [0.5, 0.3, 0.2],
  4: [0.4, 0.14, 0.3, 0.16],
  6: [0.26, 0.1, 0.2, 0.1, 0.2, 0.14],
  8: [0.2, 0.08, 0.16, 0.1, 0.14, 0.08, 0.14, 0.1],
};

function positions(lo: number, hi: number, n: number, unequal: boolean): number[] {
  const w = unequal && UNEVEN[n] ? UNEVEN[n] : Array.from({ length: n }, () => 1 / n);
  const out: number[] = [];
  let acc = 0;
  for (let i = 0; i < n - 1; i++) {
    acc += w[i];
    out.push(lo + (hi - lo) * acc);
  }
  return out;
}

const GRID: Record<number, [number, number]> = { 2: [1, 2], 4: [2, 2], 6: [3, 2], 8: [4, 2], 9: [3, 3] };

function bounds(poly: Pt[]): [number, number, number, number] {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function wedges(n: number, unequal: boolean): Pt[][] {
  const w = unequal && UNEVEN[n] ? UNEVEN[n] : Array.from({ length: n }, () => 1 / n);
  const out: Pt[][] = [];
  let a0 = -Math.PI / 2;
  for (const f of w) {
    const a1 = a0 + f * 2 * Math.PI;
    const steps = Math.max(2, Math.ceil((a1 - a0) / (Math.PI / 60)));
    const arc: Pt[] = Array.from({ length: steps + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / steps;
      return [50 + 42 * Math.cos(a), 50 + 42 * Math.sin(a)];
    });
    out.push(n === 1 ? arc : [[50, 50], ...arc]);
    a0 = a1;
  }
  return out;
}

/** Default cut for a shape: wedges for circles, strips otherwise. */
export const defaultCut = (shape: ShapeName): Cut => (shape === 'circle' ? 'wedges' : shape === 'hexagon' ? 'hex' : shape === 'triangle' ? 'tri' : 'strips');

/**
 * The parts of a cut shape, in shading order, or null when the shape can't be cut that way.
 * Supported: circle (wedges any n; strips 2 equal, or 2-4 not equal), rectangle/square (strips, grid 2/4/6/8/9),
 * square (diagonals 2/4), triangle (tri 2/3/4/6), hexagon (hex 2/3/6).
 */
export function shapePieces(shape: ShapeName, parts: number, cut: Cut = defaultCut(shape), unequal = false): Pt[][] | null {
  const body = outline(shape);
  const [x0, y0, x1, y1] = bounds(body);
  if (parts === 1) return [body];
  if (shape === 'circle') {
    if (cut === 'wedges') return wedges(parts, unequal);
    if (cut === 'strips') {
      if (parts === 2) return slabs(body, [unequal ? 64 : 50], 0);
      // Evenly spaced straight cuts across a circle never make equal parts.
      return unequal && parts <= 4 ? slabs(body, positions(x0, x1, parts, false), 0) : null;
    }
    return null;
  }
  if (shape === 'rectangle' || shape === 'square') {
    if (cut === 'strips') return slabs(body, positions(x0, x1, parts, unequal), 0);
    if (cut === 'grid') {
      const g = GRID[parts];
      if (!g) return null;
      const [cols, rows] = g;
      const xs = unequal && cols > 1 ? positions(x0, x1, cols, true) : positions(x0, x1, cols, false);
      const ys = unequal ? (rows === 2 ? [y0 + (y1 - y0) * 0.3] : positions(y0, y1, rows, true)) : positions(y0, y1, rows, false);
      return slabs(body, xs, 0).flatMap((col) => slabs(col, ys, 1));
    }
    if (cut === 'diagonals' && shape === 'square') {
      const [tl, tr, br, bl] = body;
      if (parts === 2) return unequal ? [[tl, tr, br, [60, 85]], [tl, [60, 85], bl]] : [[tl, tr, br], [tl, br, bl]];
      if (parts === 4) return fan(unequal ? [36, 62] : [50, 50], body);
    }
    return null;
  }
  if (shape === 'triangle' && cut === 'tri') {
    const [a, b, c] = body;
    const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const [mab, mbc, mca] = [mid(a, b), mid(b, c), mid(c, a)];
    const g: Pt = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    if (parts === 2) {
      const m: Pt = unequal ? [66, 88] : mbc;
      return [[a, c, m], [a, m, b]];
    }
    if (parts === 3) {
      if (unequal) return slabs(body, [40, 64], 1);
      return [[a, mab, g, mca], [b, mbc, g, mab], [c, mca, g, mbc]];
    }
    if (parts === 4) {
      if (unequal) {
        const base = [c, [22, 88], [40, 88], [70, 88], b] as Pt[];
        return base.slice(0, -1).map((p, i) => [a, p, base[i + 1]]);
      }
      return [[a, mab, mca], [mab, b, mbc], [mca, mbc, c], [mab, mbc, mca]];
    }
    if (parts === 6) {
      const ring: Pt[] = [a, mab, b, mbc, c, mca];
      return fan(unequal ? [40, 66] : g, ring);
    }
    return null;
  }
  if (shape === 'hexagon' && cut === 'hex') {
    const v = body;
    if (parts === 2) return slabs(body, [unequal ? 34 : 50], 1);
    if (parts === 3) {
      const p: Pt = unequal ? [36, 62] : [50, 50];
      return [[p, v[5], v[0], v[1]], [p, v[1], v[2], v[3]], [p, v[3], v[4], v[5]]];
    }
    if (parts === 6) return fan(unequal ? [38, 62] : [50, 50], v);
    return null;
  }
  return null;
}

export function area(poly: Pt[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

/** True when every part has (nearly) the same area. */
export function piecesEqual(pieces: Pt[][]): boolean {
  const areas = pieces.map(area);
  const mean = areas.reduce((s, a) => s + a, 0) / areas.length;
  return areas.every((a) => Math.abs(a - mean) / mean < 0.03);
}

export const toPoints = (poly: Pt[]) => poly.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
