// M3 — Modified Nodal Analysis (DC/RMS) with multi-channel devices.
// Node graph from wires + ideal shorts; resistive branches; voltage-source
// branch currents; per-terminal voltages (tv) for PLC input sensing.
// Multi-terminal devices: PLC (pwr + 4 DI + 4 DO), VFD (out/in/DI).
// E1 additions: piecewise-linear Newton iteration for diode/zener branches
// and C/L companion models (histories arrive via SolveOpt.hist).
import { bbGroupOf, bbTermCount, isBreadboard } from "../data/breadboard";
import { LIBRARY } from "../data/library";
import { LOGIC_V, ROUT, isLogic, outTermsOf, type DigState } from "./digital";
import type { DeviceType } from "../state/store";

export interface Reading {
  /** voltage across the device's main pair (term0 → term1 for loads) */
  v: number;
  /** current through the main pair, A (sources: delivered positive) */
  i: number;
  /** node voltage at EVERY terminal relative to the reference node */
  tv?: number[];
}

export interface NodalResult {
  ok: boolean;
  fault?: string;
  readings: Record<string, Reading>;
  /** E1: solved C/L state for the transient module to commit */
  state?: Record<string, { vc?: number; il?: number }>;
  /** E1: nonlinear devices currently conducting (PWL mode ≠ off) */
  conducting?: Record<string, boolean>;
  /** E6: per-channel conduction for multi-channel outputs (rgb-led, seg7) */
  channels?: Record<string, boolean[]>;
}

export interface SolDevice {
  id: string;
  type: DeviceType;
  name: string;
  params: Record<string, number>;
}

export interface SolWire {
  id: string;
  a: { dev: string; term: number };
  b: { dev: string; term: number };
}

/** per-solve switch overrides (linked aux contacts) + PLC/VFD commands */
export interface SolveOpt {
  switches?: Record<string, boolean>;
  plcOut?: boolean[];
  runMap?: Record<string, boolean>;
  /** latched thermal-overload trips — open circuits until manual reset */
  tripped?: Record<string, boolean>;
  /** E1: committed C/L histories (id → {vc, il}); absent = DC ideal */
  hist?: Record<string, { vc?: number; il?: number }>;
  /** E1: time step for companion models (ms, default150 = store tick) */
  dtMs?: number;
  /** E2: digital state — logic outputs are stamped from here */
  dig?: DigState;
}

const termKey = (dev: string, term: number) => `${dev}:${term}`;

/** one nonlinear branch: device + channel index + anode/cathode terms */
interface NlChan {
  dev: SolDevice;
  ch: number;
  a: number;
  k: number;
  vf: number;
  z: number;
  hasZ: boolean;
}

/** terminal count per device family (multi-terminal modules) */
export function termCountOfDev(d: SolDevice): number {
  if (d.type === "plc") return 10;
  if (d.type === "vfd") return 6;
  if (d.type === "keypad-4x4") return 8;
  if (d.type === "dip-switch") return 6;
  if (d.type === "rgb-led") return 4;
  if (d.type === "neopixel" || d.type === "neopixel-strip") return 4;
  if (d.type === "servo") return 3;
  if (d.type === "motor-encoder") return 4;
  if (d.type === "seg7") return 10;
  if (d.type === "lcd16x2") return 16;
  if (isBreadboard(d.type)) return bbTermCount(d.type);
  const lib = LIBRARY.find((l) => l.type === d.type);
  if (lib) return lib.terms.length;
  return 2;
}

/** extra terminal pairs a device bridges beyond (0,1): DIP poles, keypad key */
export function extraPairs(d: SolDevice): [number, number][] {
  if (d.type === "dip-switch") {
    const out: [number, number][] = [];
    for (let p = 0; p < 3; p++)
      if ((d.params[`d${p + 1}`] ?? 0) === 1) out.push([p * 2, p * 2 + 1]);
    return out;
  }
  if (d.type === "keypad-4x4") {
    const k = d.params.key ?? -1;
    if (k >= 0 && k <= 15) return [[Math.floor(k / 4), 4 + (k % 4)]];
  }
  // E6: NeoPixel data pass-through (DIN ↔ DOUT), seg7 tied common cathodes
  if (d.type === "neopixel" || d.type === "neopixel-strip") return [[2, 3]];
  if (d.type === "seg7") return [[8, 9]];
  return [];
}

export const SOURCE_TYPES: DeviceType[] = [
  "source",
  "ir-remote",
  "ac-source",
  "battery",
  "generator",
  "battery-9v",
  "battery-aa",
  "battery-aaa",
  "battery-1.5v",
  "coin-cell",
  "potato",
  "lemon",
];

/** ideal shorts: merge their two terminals (normally-closed paths) */
const SHORT_TYPES: DeviceType[] = [
  "ground",
  "fuse",
  "breaker-1p",
  "breaker-3p",
  "mccb",
  "surge",
  "rccb",
  "terminal-block",
  "junction-box",
  "connector",
  "estop",
  "selector",
  "keyswitch",
  "switch-2way",
];

export function isSource(d: SolDevice): boolean {
  return SOURCE_TYPES.includes(d.type);
}

/** does this device bridge its terminals right now? */
export function isShort(
  d: SolDevice,
  pressed: string[],
  running: boolean,
  switches?: Record<string, boolean>,
): boolean {
  if (switches && d.id in switches) return switches[d.id];
  if (SHORT_TYPES.includes(d.type)) return true;
  if (d.type === "button") return running && pressed.includes(d.id);
  if (d.type === "button-nc") return running && !pressed.includes(d.id);
  // field sensors close when their process condition is met (params drive them)
  if (d.type === "proximity-sensor") return (d.params.target ?? 0) === 1;
  if (d.type === "photo-sensor") return (d.params.blocked ?? 0) === 1;
  if (d.type === "pressure-sensor")
    return (d.params.pv ?? 0) >= (d.params.sp ?? 10);
  if (d.type === "level-sensor") return (d.params.lv ?? 0) >= (d.params.sp ?? 5);
  // §2 live inputs — E3 controls mutate these params while running
  if (d.type === "slide-switch") return (d.params.on ?? 0) === 1;
  if (d.type === "ir-sensor") return (d.params.rx ?? 0) === 1;
  if (d.type === "pir") return (d.params.motion ?? 0) === 1;
  if (d.type === "tilt-switch") return (d.params.tilt ?? 0) === 1;
  if (d.type === "tilt-switch-2") return (d.params.tilt ?? 0) === 0;
  if (d.type === "ultrasonic") return (d.params.dist ?? 100) <= (d.params.sp ?? 20);
  if (d.type === "gas-sensor") return (d.params.ppm ?? 0) >= (d.params.sp ?? 500);
  // unlinked NC contacts rest closed; NO contacts rest open (linked overrides
  // arrive through the switches map from the settle loop)
  if (d.type === "aux-nc") return true;
  return false;
}

/** resistive branch resistance in Ω (main pair), or null when not resistive */
export function resistanceOf(d: SolDevice): number | null {
  switch (d.type) {
    case "lamp":
    case "lamp-amber":
    case "resistor":
      return d.params.r || 100;
    case "potentiometer":
      return d.params.r || 10000;
    case "thermistor":
      return d.params.r || 1000;
    // §2 live sensors — resistance tracks the E3 control value
    case "ldr":
      return 1e6 / ((d.params.lux ?? 20) + 1) + 100;
    case "photodiode":
      return 5e5 / ((d.params.light ?? 0) + 1) + 200;
    case "ambient-light":
      return 2e5 / ((d.params.lux ?? 50) + 1) + 500;
    case "flex-sensor":
      return 10000 + (d.params.bend ?? 0) * 200;
    case "force-sensor":
      return 50000 / ((d.params.force ?? 0) + 1) + 100;
    case "tmp36":
      return 1000 + (d.params.t ?? 20) * 12;
    case "buzzer":
    case "beacon":
      return d.params.r || 500;
    case "jumper":
      return 1e-3; // permanently closed shunt
    case "voltmeter":
    case "multimeter":
      return 1e6;
    case "ammeter":
    case "clamp":
      return 1e-3;
    case "motor":
    case "motor-1ph":
    case "motor-dc":
    case "gearmotor":
    case "motor-encoder":
      return d.params.r || 200;
    // §3 outputs modelled as powered loads (light/spin read their voltage)
    case "bulb":
      return d.params.r || (24 * 24) / Math.max(1, d.params.w ?? 40);
    case "neopixel":
    case "neopixel-strip":
      return d.params.r || 50;
    case "servo":
      return d.params.r || 500;
    case "overload":
      return 0.001; // shunt: readable current for the trip detector
    case "pt100":
      // standard Pt100 curve: R = 100·(1 + 0.00385·t) — wire it in series
      // with an ammeter or across a divider to read temperature live
      return 100 * (1 + 0.00385 * (d.params.t ?? 20));
    case "contactor":
    case "contactor-rev":
    case "relay":
      return d.params.r || 1200; // coil
    case "plc":
      return 100; // power-pair consumption (stamps skip it & add DI/DO)
    default:
      return null;
  }
}

export function isResistive(d: SolDevice): boolean {
  return resistanceOf(d) !== null;
}

/** default EMF per source type (params.v wins) */
export function emfOf(d: SolDevice): number {
  if (d.params.v) return d.params.v;
  if (d.type === "ac-source") return 230;
  if (d.type === "generator") return 400;
  if (d.type === "battery-9v") return 9;
  if (d.type === "battery-aa" || d.type === "battery-aaa" || d.type === "battery-1.5v")
    return 1.5;
  if (d.type === "coin-cell") return 3;
  if (d.type === "potato" || d.type === "lemon") return 0.9;
  return 24;
}

/** internal (Thevenin) resistance of real cells — bio cells are high */
export function internalR(d: SolDevice): number {
  if (d.params.rint) return d.params.rint;
  if (d.type === "potato") return 400;
  if (d.type === "lemon") return 250;
  return 0;
}

class Union {
  p = new Map<string, string>();
  find(x: string): string {
    if (!this.p.has(x)) this.p.set(x, x);
    let r = x;
    while (this.get(r) !== r) r = this.get(r)!;
    let c = x;
    while (this.get(c) !== r) {
      const n = this.get(c)!;
      this.p.set(c, r);
      c = n;
    }
    return r;
  }
  private get(k: string): string {
    return this.p.get(k) ?? k;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.p.set(ra, rb);
  }
}

function gauss(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const x = new Array<number>(n).fill(0);
  const pivotCol = new Array<number>(n).fill(-1);
  let row = 0;
  for (let k = 0; k < n && row < n; k++) {
    // partial pivot over the active rows
    let p = -1;
    for (let r = row; r < n; r++) {
      if (p < 0 || Math.abs(A[r][k]) > Math.abs(A[p][k])) {
        if (Math.abs(A[r][k]) > 1e-12) p = r;
      }
    }
    if (p < 0) continue; // column k never pivots → unknown stays free (0)
    if (p !== row) {
      const t = A[p];
      A[p] = A[row];
      A[row] = t;
      const tb = b[p];
      b[p] = b[row];
      b[row] = tb;
    }
    const kp = A[row][k];
    for (let r = row + 1; r < n; r++) {
      const f = A[r][k] / kp;
      if (f === 0) continue;
      for (let c = k; c < n; c++) A[r][c] -= f * A[row][c];
      b[r] -= f * b[row];
    }
    pivotCol[row] = k;
    row++;
  }
  // leftover rows: all-zero coefficients must carry a zero rhs,
  // otherwise the circuit is over-constrained (conflicting ideal sources)
  for (let r = row; r < n; r++) if (Math.abs(b[r]) > 1e-9) return null;
  // back-substitution over pivot rows
  for (let r = row - 1; r >= 0; r--) {
    const k = pivotCol[r];
    let s = b[r];
    for (let c = k + 1; c < n; c++) s -= A[r][c] * x[c];
    x[k] = s / A[r][k];
  }
  return x;
}

type DMode = "off" | "on" | "zb";

export function solveNodal(
  devices: SolDevice[],
  wires: SolWire[],
  pressed: string[],
  running: boolean,
  opt: SolveOpt = {},
): NodalResult {
  const sources = devices.filter(isSource);
  const plcOut = opt.plcOut ?? [false, false, false, false];
  const runMap = opt.runMap ?? {};
  const hasE =
    running &&
    (sources.length > 0 || plcOut.some(Boolean) || Object.values(runMap).some(Boolean));
  if (!hasE) return { ok: false, readings: {} };

  // 1) node graph: wires + ideal shorts (incl. switch overrides & sensors)
  const uf = new Union();
  const ufTerms = termCountOfDev;
  // breadboards only materialise holes that carry a wire — a full board has
  //420 holes and pre-registering them all would explode the matrix size
  const wiredHoles = new Set<string>();
  for (const w of wires) {
    wiredHoles.add(termKey(w.a.dev, w.a.term));
    wiredHoles.add(termKey(w.b.dev, w.b.term));
  }
  const regTerms = (d: SolDevice): number[] => {
    const n = ufTerms(d);
    // E2 logic + tie-point connectors: only wired terminals join the matrix
    const wiredOnly =
      isBreadboard(d.type) || isLogic(d.type) || d.type === "header-8" || d.type === "usb-a";
    if (!wiredOnly) return Array.from({ length: n }, (_, t) => t);
    const out: number[] = [];
    for (let t = 0; t < n; t++) if (wiredHoles.has(termKey(d.id, t))) out.push(t);
    return out;
  };
  for (const d of devices)
    for (const t of regTerms(d)) uf.find(termKey(d.id, t));
  for (const w of wires)
    uf.union(termKey(w.a.dev, w.a.term), termKey(w.b.dev, w.b.term));
  for (const d of devices)
    if (isShort(d, pressed, running, opt.switches))
      uf.union(termKey(d.id, 0), termKey(d.id, 1));
  for (const d of devices)
    for (const [a, b] of extraPairs(d)) uf.union(termKey(d.id, a), termKey(d.id, b));
  // breadboard: wired holes sharing a tie-strip / rail become one node
  for (const d of devices) {
    if (!isBreadboard(d.type)) continue;
    const first = new Map<string, number>();
    for (const t of regTerms(d)) {
      const g = bbGroupOf(d.type, t);
      const f = first.get(g);
      if (f === undefined) first.set(g, t);
      else uf.union(termKey(d.id, f), termKey(d.id, t));
    }
  }

  // 2) node indices — reference = ground node when present, else source term0
  const ground = devices.find((d) => d.type === "ground");
  const refDevice = ground ?? sources[0] ?? devices[0];
  const refKey = uf.find(termKey(refDevice.id, 0));
  const indexOf = new Map<string, number>();
  const nodeCount = (root: string) => {
    if (root === refKey) return -1;
    if (!indexOf.has(root)) indexOf.set(root, indexOf.size);
    return indexOf.get(root)!;
  };
  // pre-register EVERY terminal (PLC:10, VFD:6, keypad:8, DIP:6) so n is
  // final before the matrix is allocated — lazy registration corrupts indexing
  const termCountOf = termCountOfDev;
  for (const d of devices)
    for (const t of regTerms(d)) nodeCount(uf.find(termKey(d.id, t)));

  const n = indexOf.size;
  const srcCount = sources.length;
  const vfdDevs = devices.filter(
    (d) => d.type === "vfd" && (runMap[d.id] || d.params.run === 1),
  );
  const doChans: { dev: SolDevice; ch: number }[] = [];
  const plc = devices.find((d) => d.type === "plc");
  if (plc) {
    for (let ch = 0; ch < 4; ch++) if (plcOut[ch]) doChans.push({ dev: plc, ch });
  }
  // E1/E6 nonlinear CHANNELS always take a branch row → matrix size is fixed
  // and the PWL iteration only rewrites coefficients between passes.
  // led =1 branch (PWL with Vf≈2), rgb-led =3 (R/G/B → CC), seg7 =8 (seg → CC1)
  const chans: NlChan[] = [];
  for (const d of devices) {
    const push = (ch: number, a: number, k: number, vf: number, z: number) =>
      chans.push({ dev: d, ch, a, k, vf, z, hasZ: d.type === "zener" });
    if (d.type === "diode" || d.type === "zener")
      push(0, 0, 1, d.params.vf ?? 0.7, d.params.vz ?? 5.1);
    else if (d.type === "led") push(0, 0, 1, d.params.vf ?? 2, 0);
    else if (d.type === "rgb-led") {
      push(0, 0, 3, 2, 0);
      push(1, 1, 3, 2, 0);
      push(2, 2, 3, 2, 0);
    } else if (d.type === "seg7") for (let i = 0; i < 8; i++) push(i, i, 8, 1.8, 0);
  }
  const chanKey = (c: NlChan) => `${c.dev.id}#${c.ch}`;
  const modes = new Map<string, DMode>();
  for (const c of chans) modes.set(chanKey(c), "off");

  const idx = (dev: string, term: number) => nodeCount(uf.find(termKey(dev, term)));
  const vAt = (xv: number[], dev: string, term: number) => {
    // safe read: never lazily assign an index for an unregistered node
    // (breadboard holes that carry no wire are not in the matrix)
    const root = uf.find(termKey(dev, term));
    if (root === refKey) return 0;
    const i = indexOf.get(root);
    return i === undefined || i < 0 ? 0 : (xv[i] ?? 0);
  };

  const dtS = (opt.dtMs ?? 150) / 1000;
  const isCap = (t: string) => t === "capacitor" || t === "cap-polar";

  const srcRow = new Map<string, number>();
  const vfdRow = new Map<string, number>();
  const doRow = new Map<number, number>();
  const chanRow = new Map<string, number>();
  let x: number[] | null = null;
  let converged = false;

  // ---- assemble + solve + update PWL modes until stable (max8 passes) ----
  for (let nit = 0; nit < 8 && !converged; nit++) {
    const branchUnknowns = srcCount + vfdDevs.length + doChans.length + chans.length;
    const size = n + branchUnknowns;
    const A: number[][] = Array.from({ length: size }, () =>
      new Array<number>(size).fill(0),
    );
    const b = new Array<number>(size).fill(0);

    const stampR = (a: number, bb: number, R: number) => {
      if (a === bb) return;
      const G = 1 / R;
      if (a >= 0) A[a][a] += G;
      if (bb >= 0) A[bb][bb] += G;
      if (a >= 0 && bb >= 0) {
        A[a][bb] -= G;
        A[bb][a] -= G;
      }
    };
    const stampI = (a: number, bb: number, I: number) => {
      // ideal current source driving I from node a to node bb
      if (a >= 0) b[a] -= I;
      if (bb >= 0) b[bb] += I;
    };
    let rowCursor = n;
    const stampV = (plus: number, minus: number, E: number) => {
      const row = rowCursor++;
      if (plus >= 0) {
        A[plus][row] += 1;
        A[row][plus] += 1;
      }
      if (minus >= 0) {
        A[minus][row] -= 1;
        A[row][minus] -= 1;
      }
      b[row] = E;
      return row;
    };
    srcRow.clear();
    vfdRow.clear();
    doRow.clear();
    chanRow.clear();

    // 3) main-pair devices: resistive stamps + E1 C/L companions
    for (const d of devices) {
      if (d.type === "plc" || d.type === "vfd") continue;
      if (opt.tripped?.[d.id]) continue; // tripped overload = open circuit
      if (d.type === "inductor") {
        const h = opt.hist?.[d.id]?.il;
        if (h === undefined) {
          stampR(idx(d.id, 0), idx(d.id, 1), 1e-3); // DC ideal short
        } else {
          // Norton companion: i = i_hist + (dt/L)·Δv
          const G = dtS / (d.params.l ?? 0.1);
          stampR(idx(d.id, 0), idx(d.id, 1), 1 / G);
          stampI(idx(d.id, 0), idx(d.id, 1), h);
        }
        continue;
      }
      if (isCap(d.type)) {
        const h = opt.hist?.[d.id]?.vc;
        if (h !== undefined) {
          // Norton companion: i = C·(Δv − v_hist)/dt
          const G = ((d.params.c ?? 100) * 1e-6) / dtS;
          if (G > 0) {
            stampR(idx(d.id, 0), idx(d.id, 1), 1 / G);
            stampI(idx(d.id, 0), idx(d.id, 1), -G * h);
          }
        }
        continue; // no history yet → DC open (legacy behaviour)
      }
      const R = resistanceOf(d);
      if (R === null) continue;
      stampR(idx(d.id, 0), idx(d.id, 1), R);
    }

    // E2: logic outputs — Norton Thevenin: E = out · LOGIC_V through ROUT to
    // ground (a logic-high IS a voltage source). Unwired outputs drive nothing.
    for (const d of devices) {
      if (!isLogic(d.type)) continue;
      for (const t of outTermsOf(d.type)) {
        if (!wiredHoles.has(termKey(d.id, t))) continue;
        const E = (opt.dig?.out[termKey(d.id, t)] ?? 0) * LOGIC_V;
        const node = idx(d.id, t);
        stampR(node, -1, ROUT);
        stampI(-1, node, E / ROUT);
      }
    }

    // 4) type sources: + at term1, − at term0 → v(term1) − v(term0) = E
    //    real cells add their Thevenin resistance inside the branch row
    for (const s of sources) {
      if (s.type === "ir-remote" && (s.params.btn ?? 0) === 0) {
        // button released → transmitter off: present an open circuit (bleed)
        stampR(idx(s.id, 0), idx(s.id, 1), 1e7);
        continue;
      }
      const row = stampV(idx(s.id, 1), idx(s.id, 0), emfOf(s));
      const rint = internalR(s);
      if (rint > 0) A[row][row] -= rint;
      srcRow.set(s.id, row);
    }

    // 5) VFD channels: out pair (U=0,W=1) source at E =400·f/50 when running;
    //    mains pair (L=2,N=3) R load; DI1 sense R to COM (5)
    for (const vf of vfdDevs) {
      const f = vf.params.f ?? 50;
      const E = 400 * (f / 50);
      vfdRow.set(vf.id, stampV(idx(vf.id, 1), idx(vf.id, 0), E));
      stampR(idx(vf.id, 2), idx(vf.id, 3), 2000); // line-side draw
      stampR(idx(vf.id, 4), idx(vf.id, 5), 1e4); // DI1 sense
    }

    // 6) PLC channels: pwr pair (L+=0, M=1) R load; DI (2+i ↔1)10k sink;
    //    DO (6+i →1) sourcing24 V when the program turns the bit on
    if (plc) {
      stampR(idx(plc.id, 0), idx(plc.id, 1), 100);
      for (let ch = 0; ch < 4; ch++) stampR(idx(plc.id, 2 + ch), idx(plc.id, 1), 1e4);
      for (const { dev, ch } of doChans)
        doRow.set(ch, stampV(idx(dev.id, 6 + ch), idx(dev.id, 1), 24));
    }

    //6b) E1 nonlinear branches (PWL): v_ak = Veff + R·i, KCL mirrored from
    //    stampV so positive x[row] = forward current (anode → cathode)
    for (const c of chans) {
      const mode = modes.get(chanKey(c)) ?? "off";
      const R = mode === "off" ? 1e7 : 0.5;
      const Veff = mode === "on" ? c.vf : mode === "zb" ? -c.z : 0;
      const row = rowCursor++;
      const a = idx(c.dev.id, c.a);
      const k = idx(c.dev.id, c.k);
      if (a >= 0) {
        A[a][row] += 1;
        A[row][a] += 1;
      }
      if (k >= 0) {
        A[k][row] -= 1;
        A[row][k] -= 1;
      }
      A[row][row] -= R;
      b[row] = Veff;
      chanRow.set(chanKey(c), row);
    }

    x = gauss(A, b);
    if (!x)
      return {
        ok: false,
        fault: "Nodal solve failed — conflicting or floating ideal sources",
        readings: {},
      };

    // PWL mode update (voltage activates, current deactivates → hysteresis)
    let changed = false;
    for (const c of chans) {
      const vAk = vAt(x, c.dev.id, c.a) - vAt(x, c.dev.id, c.k);
      const i = x[chanRow.get(chanKey(c))!];
      const mode = modes.get(chanKey(c))!;
      let next = mode;
      if (mode === "off") {
        if (vAk > c.vf + 0.02) next = "on";
        else if (c.hasZ && vAk < -c.z - 0.02) next = "zb";
      } else if (mode === "on") {
        if (i < -1e-6) next = "off";
      } else {
        // zb: reverse conduction carries negative branch current
        if (i > 1e-6) next = "off";
      }
      if (next !== mode) {
        modes.set(chanKey(c), next);
        changed = true;
      }
    }
    if (!changed) converged = true;
  }

  if (!x)
    return {
      ok: false,
      fault: "Nodal solve failed — conflicting or floating ideal sources",
      readings: {},
    };
  const xv = x;

  // E1 solved state for the transient module (only with a seeded history)
  const state: Record<string, { vc?: number; il?: number }> = {};
  for (const d of devices) {
    if (isCap(d.type)) {
      if (opt.hist?.[d.id]?.vc !== undefined)
        state[d.id] = { vc: vAt(xv, d.id, 0) - vAt(xv, d.id, 1) };
    } else if (d.type === "inductor") {
      const h = opt.hist?.[d.id]?.il;
      if (h !== undefined) {
        const G = dtS / (d.params.l ?? 0.1);
        state[d.id] = {
          il: h + G * (vAt(xv, d.id, 0) - vAt(xv, d.id, 1)),
        };
      }
    }
  }
  const conducting: Record<string, boolean> = {};
  const channels: Record<string, boolean[]> = {};
  for (const c of chans) {
    const m = modes.get(chanKey(c));
    const on = m === "on" || m === "zb";
    (channels[c.dev.id] ??= [])[c.ch] = on;
    conducting[c.dev.id] = (conducting[c.dev.id] ?? false) || on;
  }

  //7) readings — main pair + per-terminal voltages for everyone
  const readings: Record<string, Reading> = {};
  for (const d of devices) {
    const tv: number[] = [];
    for (let t = 0; t < termCountOf(d); t++) tv.push(vAt(xv, d.id, t));
    const dv = (tv[0] ?? 0) - (tv[1] ?? 0);
    readings[d.id] = { v: dv, i: 0, tv };
  }
  for (const s of sources) {
    const row = srcRow.get(s.id);
    if (row === undefined) continue; // ir-remote with released button
    const rint = internalR(s);
    // terminal voltage droops under load: E + rint·x[row] (x[row] <0 when
    // delivering, mirroring the i = −x[row] convention)
    readings[s.id] = {
      v: emfOf(s) + rint * xv[row],
      i: -xv[row],
      tv: readings[s.id].tv,
    };
  }
  for (const vf of vfdDevs) {
    const row = vfdRow.get(vf.id)!;
    readings[vf.id] = { v: 400 * ((vf.params.f ?? 50) / 50), i: -xv[row], tv: readings[vf.id].tv };
  }
  for (const c of chans) {
    const r = readings[c.dev.id];
    r.i += xv[chanRow.get(chanKey(c))!]; // + = forward (anode → cathode)
  }
  for (const d of devices) {
    if (d.type === "inductor") {
      const r = readings[d.id];
      const h = opt.hist?.[d.id]?.il;
      r.i =
        h !== undefined
          ? h + (dtS / (d.params.l ?? 0.1)) * r.v
          : r.v / 1e-3;
      continue;
    }
    const R = resistanceOf(d);
    if (R === null || isSource(d)) continue;
    const r = readings[d.id];
    if (opt.tripped?.[d.id]) r.i = 0;
    else r.i = r.v / R;
  }
  if (plc) {
    const r = readings[plc.id];
    const pwr = (r.tv?.[0] ?? 0) - (r.tv?.[1] ?? 0);
    r.v = pwr;
    r.i = pwr / 100;
  }
  // normalise IEEE −0 for the UI
  for (const r of Object.values(readings)) {
    if (Object.is(r.v, -0)) r.v = 0;
    if (Object.is(r.i, -0)) r.i = 0;
    if (r.tv) r.tv = r.tv.map((t) => (Object.is(t, -0) ? 0 : t));
  }
  return { ok: true, readings, state, conducting, channels };
}
