// E1 transient state — companion-model histories for C/L devices.
// Pure module state (no DOM). Histories are committed ONCE per sim tick so
// the many solveNodal calls made inside one React render all agree; between
// ticks every solve reads the same frozen history.
import type { DeviceType } from "../state/store";

/** matches the store tick interval (Canvas setInterval) */
export const DT_MS = 150;

export interface HistEntry {
  /** capacitor voltage, term0 − term1 (V) */
  vc?: number;
  /** inductor current, term0 → term1 (A) */
  il?: number;
}

const CAP_TYPES: DeviceType[] = ["capacitor", "cap-polar", "inductor"];

const capable = (type: string) => CAP_TYPES.includes(type as DeviceType);

/** committed history — stamped by solveNodal via SolveOpt.hist */
const hist = new Map<string, HistEntry>();
/** latest solved state — committed into hist on the next tick */
const last = new Map<string, HistEntry>();

/** wipe all transient state (stop / reset) */
export function resetTransient(): void {
  hist.clear();
  last.clear();
}

/** initial conditions when a run starts (vc = 0, il = 0) */
export function seedTransient(devices: { id: string; type: string }[]): void {
  for (const d of devices)
    if (capable(d.type)) {
      if (!hist.has(d.id)) hist.set(d.id, { vc: 0, il: 0 });
      if (!last.has(d.id)) last.set(d.id, { vc: 0, il: 0 });
    }
}

/** advance one time step: commit the latest solved state, prune removed devices */
export function commitTransient(devices: { id: string; type: string }[]): void {
  const alive = new Set(devices.filter((d) => capable(d.type)).map((d) => d.id));
  for (const id of [...hist.keys()]) if (!alive.has(id)) hist.delete(id);
  for (const id of [...last.keys()]) if (!alive.has(id)) last.delete(id);
  for (const id of alive) hist.set(id, { ...(last.get(id) ?? { vc: 0, il: 0 }) });
}

/** snapshot for SolveOpt — only devices that have a history entry */
export function histSnapshot(devices: { id: string; type: string }[]): Record<string, HistEntry> {
  const out: Record<string, HistEntry> = {};
  for (const d of devices)
    if (capable(d.type)) {
      const h = hist.get(d.id);
      if (h) out[d.id] = { ...h };
    }
  return out;
}

/** record the state solved in this pass (only C/L ids are ever written here) */
export function noteSolved(state: Record<string, HistEntry>): void {
  for (const [id, e] of Object.entries(state))
    last.set(id, { ...(last.get(id) ?? {}), ...e });
}
