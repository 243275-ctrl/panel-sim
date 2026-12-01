// E2 — digital/boolean engine for §11 logic.
// Combinational gates settle inside one simulate() call; sequential elements
// step ONCE per call on CLK rising edges (the store's150 ms tick).
// Bridge to MNA: outputs are stamped as Norton Thevenin sources
// (E = out · LOGIC_V through ROUT) — a logic-high IS a voltage source.
import type { DeviceType } from "../state/store";

/** logic rail, V */
export const LOGIC_V = 5;
/** input threshold: v ≥ V_HI reads HIGH */
export const V_HI = 2.5;
/** output Thevenin resistance, Ω (LED-friendly: (5−2)/100 =30 mA) */
export const ROUT = 100;
/** inverting Schmitt hysteresis points, V */
export const SCHMITT_ON = 3;
export const SCHMITT_OFF = 2;

export const COMB_TYPES: readonly DeviceType[] = [
  "and-gate", "or-gate", "xor-gate", "nand-gate", "nor-gate",
  "not-gate", "schmitt", "adder", "decoder",
];
export const SEQ_TYPES: readonly DeviceType[] = [
  "jk-ff", "d-ff", "sr-latch", "counter", "shift-reg", "johnson",
];
export const LOGIC_TYPES: readonly DeviceType[] = [...COMB_TYPES, ...SEQ_TYPES];

export function isLogic(type: string): boolean {
  return (LOGIC_TYPES as readonly string[]).includes(type);
}
export function isSeq(type: string): boolean {
  return (SEQ_TYPES as readonly string[]).includes(type);
}

/** output terminal indices per logic type (input terms come first) */
export function outTermsOf(type: string): number[] {
  switch (type) {
    case "and-gate": case "or-gate": case "xor-gate":
    case "nand-gate": case "nor-gate":
      return [2];
    case "not-gate": case "schmitt":
      return [1];
    case "adder":
      return [2, 3]; // S, CO
    case "decoder":
      return [4, 5, 6, 7, 8, 9, 10]; // a..g
    case "jk-ff":
      return [3, 4]; // Q, Q'
    case "d-ff": case "sr-latch":
      return [2, 3];
    case "counter": case "shift-reg":
      return [2, 3, 4, 5]; // Q0..Q3
    case "johnson":
      return [1, 2, 3, 4];
    default:
      return [];
  }
}

/** CLK terminal index for sequential types (−1 = level-sensitive, no clock) */
export function clkTermOf(type: string): number {
  switch (type) {
    case "jk-ff": return 2;
    case "d-ff": return 1;
    case "counter": case "shift-reg": case "johnson": return 0;
    default: return -1;
  }
}

export interface DigState {
  /** output values keyed `${id}:${term}` — absent =0 */
  out: Record<string, number>;
  /** previous CLK voltage per device id (edge detection) */
  prev: Record<string, number>;
}

export const digKey = (id: string, term: number): string => `${id}:${term}`;

export function initDig(devices: { id: string; type: string }[]): DigState {
  const out: Record<string, number> = {};
  const prev: Record<string, number> = {};
  for (const d of devices) {
    if (!isLogic(d.type)) continue;
    for (const t of outTermsOf(d.type)) out[digKey(d.id, t)] = 0;
    if (clkTermOf(d.type) >= 0) prev[d.id] = 0;
  }
  return { out, prev };
}

export function digEquals(a: DigState, b: DigState): boolean {
  const ka = Object.keys(a.out);
  if (ka.length !== Object.keys(b.out).length) return false;
  for (const k of ka) if ((a.out[k] ?? 0) !== (b.out[k] ?? 0)) return false;
  for (const k of Object.keys(a.prev)) if ((a.prev[k] ?? 0) !== (b.prev[k] ?? 0)) return false;
  return true;
}

const hi = (v: number | undefined): boolean => (v ?? 0) >= V_HI;
export const key = digKey;

/** pure combinational output values for a gate given its input bits */
export function combOut(type: string, ins: number[]): number[] {
  const [a, b] = [ins[0] ? 1 : 0, ins[1] ? 1 : 0];
  switch (type) {
    case "and-gate": return [a & b];
    case "or-gate": return [a | b];
    case "xor-gate": return [a ^ b];
    case "nand-gate": return [a & b ? 0 : 1];
    case "nor-gate": return [a | b ? 0 : 1];
    case "not-gate": return [a ? 0 : 1];
    case "adder": return [a ^ b, a & b]; // S, CO
    case "decoder": {
      // BCD D0..D3 (LSB first) → common-cathode a..g;10..15 blank
      const v = (ins[0] ? 1 : 0) | (ins[1] ? 2 : 0) | (ins[2] ? 4 : 0) | (ins[3] ? 8 : 0);
      const T = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
      if (v > 9) return [0, 0, 0, 0, 0, 0, 0];
      const m = T[v];
      return [0, 1, 2, 3, 4, 5, 6].map((i) => (m >> i) & 1);
    }
    default: return [];
  }
}

/** input terminal indices per comb type */
function inTermsOf(type: string): number[] {
  switch (type) {
    case "and-gate": case "or-gate": case "xor-gate":
    case "nand-gate": case "nor-gate":
      return [0, 1];
    case "not-gate": case "schmitt":
      return [0];
    case "adder":
      return [0, 1];
    case "decoder": return [0, 1, 2, 3];
    default: return [];
  }
}

/**
 * Settle combinational outputs against solved node voltages.
 * Returns true when any output changed (caller re-solves until stable).
 */
export function evalComb(
  devices: { id: string; type: string }[],
  tv: (id: string, term: number) => number,
  cell: DigState,
): boolean {
  let changed = false;
  const put = (k: string, v: number) => {
    if ((cell.out[k] ?? 0) !== v) {
      cell.out[k] = v;
      changed = true;
    }
  };
  for (const d of devices) {
    if (!isLogic(d.type) || isSeq(d.type)) continue;
    if (d.type === "schmitt") {
      // inverting with hysteresis — hold state inside the dead band
      const v = tv(d.id, 0);
      const k = digKey(d.id, 1);
      const cur = cell.out[k] ?? 1;
      if (v >= SCHMITT_ON) put(k, 0);
      else if (v <= SCHMITT_OFF) put(k, 1);
      void cur;
      continue;
    }
    const ins = inTermsOf(d.type).map((t) => (hi(tv(d.id, t)) ? 1 : 0));
    const outs = combOut(d.type, ins);
    outTermsOf(d.type).forEach((t, i) => put(digKey(d.id, t), outs[i] ?? 0));
  }
  return changed;
}

/**
 * One sequential step per simulate() call: detect CLK rising edges against
 * `cell.prev`, update Q (level RST for the counter applies immediately).
 * Returns true when any output changed.
 */
export function evalSeq(
  devices: { id: string; type: string }[],
  tv: (id: string, term: number) => number,
  cell: DigState,
): boolean {
  let changed = false;
  const put = (k: string, v: number) => {
    if ((cell.out[k] ?? 0) !== v) {
      cell.out[k] = v;
      changed = true;
    }
  };
  const qGet = (id: string, type: string): number =>
    cell.out[digKey(id, outTermsOf(type)[0])] ?? 0;
  const qSet = (id: string, type: string, q: number) => {
    const [tq, tqb] = outTermsOf(type);
    put(digKey(id, tq), q ? 1 : 0);
    if (tqb !== undefined) put(digKey(id, tqb), q ? 0 : 1);
  };

  for (const d of devices) {
    if (!isSeq(d.type)) continue;
    const clkT = clkTermOf(d.type);
    const clkV = clkT >= 0 ? tv(d.id, clkT) : 0;
    const prev = cell.prev[d.id] ?? 0;
    const rising = clkT >= 0 && prev < V_HI && clkV >= V_HI;
    cell.prev[d.id] = clkV;

    // level-sensitive latch — applies continuously, no clock
    if (clkT < 0 && d.type === "sr-latch") {
      const sv = hi(tv(d.id, 0));
      const rv = hi(tv(d.id, 1));
      qSet(d.id, d.type, sv && rv ? 0 : sv ? 1 : rv ? 0 : qGet(d.id, d.type));
      continue;
    }

    if (d.type === "counter") {
      // async-style level reset + edge count
      const rst = hi(tv(d.id, 1));
      if (rst) {
        qSet(d.id, d.type, 0);
        continue;
      }
      if (!rising) continue;
      const q = (cell.out[digKey(d.id, 2)] ?? 0)
        | (cell.out[digKey(d.id, 3)] ?? 0) << 1
        | (cell.out[digKey(d.id, 4)] ?? 0) << 2
        | (cell.out[digKey(d.id, 5)] ?? 0) << 3;
      const n = (q + 1) & 0xf;
      for (let i = 0; i < 4; i++) put(digKey(d.id, 2 + i), (n >> i) & 1);
      continue;
    }
    if (!rising) continue;

    switch (d.type) {
      case "jk-ff": {
        const j = hi(tv(d.id, 0));
        const k = hi(tv(d.id, 1));
        const q = qGet(d.id, d.type);
        qSet(d.id, d.type, j && k ? (q ? 0 : 1) : j ? 1 : k ? 0 : q);
        break;
      }
      case "d-ff":
        qSet(d.id, d.type, hi(tv(d.id, 0)) ? 1 : 0);
        break;
      case "sr-latch": {
        // handled by the level-sensitive branch above — kept for exhaustiveness
        const sv = hi(tv(d.id, 0));
        const rv = hi(tv(d.id, 1));
        qSet(d.id, d.type, sv && rv ? 0 : sv ? 1 : rv ? 0 : qGet(d.id, d.type));
        break;
      }
      case "shift-reg": {
        const ser = hi(tv(d.id, 1)) ? 1 : 0;
        const q0 = cell.out[digKey(d.id, 2)] ?? 0;
        const q1 = cell.out[digKey(d.id, 3)] ?? 0;
        const q2 = cell.out[digKey(d.id, 4)] ?? 0;
        put(digKey(d.id, 2), ser);
        put(digKey(d.id, 3), q0);
        put(digKey(d.id, 4), q1);
        put(digKey(d.id, 5), q2);
        break;
      }
      case "johnson": {
        const q3 = cell.out[digKey(d.id, 5)] ?? 0;
        const q0 = cell.out[digKey(d.id, 2)] ?? 0;
        const q1 = cell.out[digKey(d.id, 3)] ?? 0;
        const q2 = cell.out[digKey(d.id, 4)] ?? 0;
        put(digKey(d.id, 2), q3 ? 0 : 1);
        put(digKey(d.id, 3), q0);
        put(digKey(d.id, 4), q1);
        put(digKey(d.id, 5), q2);
        break;
      }
    }
  }
  return changed;
}

/** truth-table rows for the E2 panel: inputs (by terminal) + expected outputs */
export function truthRows(type: string): { ins: number[]; outs: number[] }[] {
  const ins = inTermsOf(type);
  const n = ins.length;
  if (!n || isSeq(type)) return [];
  const rows: { ins: number[]; outs: number[] }[] = [];
  for (let m = 0; m < 1 << n; m++) {
    const bits = ins.map((_, i) => (m >> i) & 1);
    if (type === "schmitt") continue; // hysteresis — no static table
    rows.push({ ins: bits, outs: combOut(type, bits) });
  }
  return rows;
}

/** input/output terminal indices for the panel */
export function pinsOf(type: string): { ins: number[]; outs: number[] } {
  return { ins: inTermsOf(type), outs: outTermsOf(type) };
}
