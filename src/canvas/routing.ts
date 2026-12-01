/**
 * Pure wire geometry: terminal placement, paths, obstacle-aware routing.
 * Electrical behaviour lives in the solver — this file only shapes paths.
 * No React, no store, no three.js: unit-testable in isolation.
 */
import { pinLocal } from "../data/pins";
import { termCount } from "../data/library";
import { bbFootprint, bbHolePos, isBreadboard } from "../data/breadboard";

export interface Pt {
  x: number;
  y: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** structural subset of Device — avoids importing the store (no cycles) */
export interface PosDevice {
  type: string;
  x: number;
  y: number;
  rot?: number;
  flip?: boolean;
}

const TERM_DX = 30;

/** absolute canvas position of a device terminal (rotation/flip aware) */
export function terminalPos(d: PosDevice, term: number): Pt {
  const count = termCount(d.type);
  let dx: number;
  let dy: number;
  const custom = pinLocal(d.type, term);
  if (custom) {
    dx = custom.x;
    dy = custom.y;
  } else if (isBreadboard(d.type)) {
    // holes live inside the body — position comes from the §5 grid
    const h = bbHolePos(d.type, term);
    dx = h.x;
    dy = h.y;
  } else if (term <= 1) {
    dx = term === 0 ? -TERM_DX : TERM_DX;
    dy = 0;
  } else {
    const extra = count - 2;
    const topN = Math.ceil(extra / 2);
    const botN = extra - topN;
    const spread = (i: number, n: number) => (n <= 1 ? 0 : -18 + i * (36 / (n - 1)));
    const idx = term - 2;
    if (idx < topN) {
      dx = spread(idx, topN);
      dy = -31;
    } else {
      dx = spread(idx - topN, botN);
      dy = 31;
    }
  }
  if (d.flip) dx = -dx;
  const rot = d.rot ?? 0;
  const [rx, ry] =
    rot === 90
      ? [-dy, dx]
      : rot === 180
        ? [-dx, -dy]
        : rot === 270
          ? [dy, -dx]
          : [dx, dy];
  return { x: d.x + rx, y: d.y + ry };
}

/** SVG path string for a wire: straight by default, polyline through bends */
export function wirePath(pa: Pt, pb: Pt, bends?: Pt[]): string {
  const pts = [pa, ...(bends ?? []), pb];
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
}

/**
 * Generous body footprint for obstacle avoidance: art half-sizes are ≤ 24 px
 * while terminals sit at ±30/±31 — so terminals stay OUTSIDE the rect and a
 * wire leaving its own terminal never "hits" its own device.
 */
export function deviceRect(d: { x: number; y: number; type?: string }): Rect {
  if (d.type && isBreadboard(d.type)) {
    const fp = bbFootprint(d.type);
    return { x: d.x - fp.w, y: d.y - fp.h, w: fp.w * 2, h: fp.h * 2 };
  }
  return { x: d.x - 26, y: d.y - 28, w: 52, h: 56 };
}

/** Liang–Barsky segment vs axis-aligned rect (border counts as hit) */
export function segHitsRect(a: Pt, b: Pt, r: Rect): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const p = [-dx, dx, -dy, dy];
  const q = [a.x - r.x, r.x + r.w - a.x, a.y - r.y, r.y + r.h - a.y];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}

export function pathHitsRect(pts: Pt[], r: Rect): boolean {
  for (let i = 0; i < pts.length - 1; i++)
    if (segHitsRect(pts[i], pts[i + 1], r)) return true;
  return false;
}

function orient(a: Pt, b: Pt, c: Pt): number {
  return Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
}

/** proper (non-touching) segment crossing — shared endpoints do not count */
export function segsCross(a1: Pt, a2: Pt, b1: Pt, b2: Pt): boolean {
  const d1 = orient(b1, b2, a1);
  const d2 = orient(b1, b2, a2);
  const d3 = orient(a1, a2, b1);
  const d4 = orient(a1, a2, b2);
  return (
    ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
  );
}

/** crossings with other wires; pairs sharing an endpoint (same junction) skip */
export function countCrossings(pts: Pt[], others: Pt[][]): number {
  let n = 0;
  for (const o of others) {
    const share = pts.some((p) => o.some((q) => p.x === q.x && p.y === q.y));
    if (share) continue;
    for (let i = 0; i < pts.length - 1; i++)
      for (let j = 0; j < o.length - 1; j++)
        if (segsCross(pts[i], pts[i + 1], o[j], o[j + 1])) n++;
  }
  return n;
}

export function polylineLength(pts: Pt[]): number {
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++)
    n += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  return n;
}

function cleanBends(bends: Pt[], pa: Pt, pb: Pt): Pt[] {
  const out: Pt[] = [];
  for (const b of endsGuard(bends, pa, pb)) {
    const l = out[out.length - 1];
    if (!l || Math.abs(l.x - b.x) > 0.01 || Math.abs(l.y - b.y) > 0.01)
      out.push(b);
  }
  return out;
}
const endsGuard = (bends: Pt[], pa: Pt, pb: Pt): Pt[] =>
  bends.filter(
    (b) =>
      !(Math.abs(b.x - pa.x) < 0.01 && Math.abs(b.y - pa.y) < 0.01) &&
      !(Math.abs(b.x - pb.x) < 0.01 && Math.abs(b.y - pb.y) < 0.01),
  );

/**
 * Smart route for a wire pa→pb: returns bend points (possibly []).
 * 1. straight when nothing is in the way,
 * 2. otherwise orthogonal candidates (Z/L + corridors around hit obstacles),
 * 3. scored: no body hits → fewest crossings with existing wires → shortest.
 * Last resort: an outer corridor above/below every obstacle.
 */
export function routeWire(pa: Pt, pb: Pt, obstacles: Rect[], others: Pt[][]): Pt[] {
  const straight = [pa, pb];
  if (!obstacles.some((r) => pathHitsRect(straight, r))) return [];

  const cands: Pt[][] = [];
  const mx = (pa.x + pb.x) / 2;
  const my = (pa.y + pb.y) / 2;
  cands.push([
    { x: mx, y: pa.y },
    { x: mx, y: pb.y },
  ]);
  cands.push([
    { x: pa.x, y: my },
    { x: pb.x, y: my },
  ]);
  cands.push([{ x: pb.x, y: pa.y }]);
  cands.push([{ x: pa.x, y: pb.y }]);
  for (const r of obstacles) {
    const m = 14;
    const L = r.x - m;
    const R = r.x + r.w + m;
    const T = r.y - m;
    const B = r.y + r.h + m;
    cands.push([
      { x: pa.x, y: T },
      { x: pb.x, y: T },
    ]);
    cands.push([
      { x: pa.x, y: B },
      { x: pb.x, y: B },
    ]);
    cands.push([
      { x: L, y: pa.y },
      { x: L, y: pb.y },
    ]);
    cands.push([
      { x: R, y: pa.y },
      { x: R, y: pb.y },
    ]);
    cands.push([
      { x: pa.x, y: T },
      { x: pb.x, y: T },
      { x: pb.x, y: pb.y },
    ]);
    cands.push([
      { x: pa.x, y: B },
      { x: pb.x, y: B },
      { x: pb.x, y: pb.y },
    ]);
    cands.push([
      { x: L, y: pa.y },
      { x: L, y: pb.y },
      { x: pb.x, y: pb.y },
    ]);
    cands.push([
      { x: R, y: pa.y },
      { x: R, y: pb.y },
      { x: pb.x, y: pb.y },
    ]);
  }

  let best: Pt[] | null = null;
  let bestScore = Infinity;
  for (const bends of cands) {
    const full = [pa, ...bends, pb];
    if (obstacles.some((r) => pathHitsRect(full, r))) continue;
    const score =
      countCrossings(full, others) * 100000 + polylineLength(full) + bends.length * 7;
    if (score < bestScore) {
      bestScore = score;
      best = bends;
    }
  }
  if (best) return cleanBends(best, pa, pb);

  // last resort: corridor beyond every obstacle
  const yT = Math.min(...obstacles.map((r) => r.y)) - 30;
  const yB = Math.max(...obstacles.map((r) => r.y + r.h)) + 30;
  for (const py of [yT, yB]) {
    const bends = [
      { x: pa.x, y: py },
      { x: pb.x, y: py },
    ];
    const full = [pa, ...bends, pb];
    if (!obstacles.some((r) => pathHitsRect(full, r))) return bends;
  }
  return [];
}
