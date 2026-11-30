/**
 * Electrical compatibility advisory — spec S7: warn, but allow
 * (the simulator exists to experiment; the notice toast explains the risk).
 * Pure data + rules; the store calls this at wire creation.
 */

export interface CompatEnd {
  dev: string;
  term: number;
}
export interface CompatDevice {
  id: string;
  type: string;
}

/** terminal index that carries a live supply conductor per type */
const LIVE: Record<string, number> = {
  source: 0,
  battery: 0,
  generator: 0,
  "ac-source": 0,
  "transformer-1p": 0,
  "transformer-3p": 0,
};
/** terminal index that is a return/ground reference per type */
const GND: Record<string, number> = {
  source: 1,
  battery: 1,
  "ac-source": 1,
  generator: 1,
  ground: 0,
};

const AC_TYPES = new Set([
  "ac-source",
  "generator",
  "transformer-1p",
  "transformer-3p",
]);
const DC_TYPES = new Set(["source", "battery"]);

function kindOf(type: string, term: number): "live" | "gnd" | "sig" {
  if (LIVE[type] === term) return "live";
  if (GND[type] === term) return "gnd";
  return "sig";
}

/** Warning text when the pair is electrically suspect, else null. */
export function compatWarning(
  devices: CompatDevice[],
  a: CompatEnd,
  b: CompatEnd,
): string | null {
  const da = devices.find((d) => d.id === a.dev);
  const db = devices.find((d) => d.id === b.dev);
  if (!da || !db) return null;
  const mix =
    (AC_TYPES.has(da.type) && DC_TYPES.has(db.type)) ||
    (DC_TYPES.has(da.type) && AC_TYPES.has(db.type));
  if (mix)
    return "⚠ AC and DC supply domains mixed on one wire — check before running";
  if (kindOf(da.type, a.term) === "live" && kindOf(db.type, b.term) === "live")
    return "⚠ Two live supply outputs connected — verify polarity before running";
  return null;
}
