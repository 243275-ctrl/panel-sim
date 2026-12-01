/**
 * Breadboard geometry & internal tie-groups (§5) — pure data, no imports.
 * Hole layout, term-index scheme and row/rail connectivity shared by the
 * solver (node unions), routing (terminal positions) and art/models.
 *
 * Term index scheme (stable, documented):
 *   signal:  r*10 + c   (r = row0-based, c:0-4 = a-e top bank,5-9 = f-j bottom)
 *   rails:   after signal — top+, top−, bottom+, bottom− (each `rows` holes)
 * Spacing:5.5 world units per hole pitch.
 */

export const BB_PITCH = 5.5;

export type BbType = "breadboard-full" | "breadboard-half" | "breadboard-mini";

export const BB_TYPES: BbType[] = ["breadboard-full", "breadboard-half", "breadboard-mini"];

export function isBreadboard(type: string): type is BbType {
  return type === "breadboard-full" || type === "breadboard-half" || type === "breadboard-mini";
}

/** rows of5-hole strips (a-e / f-j) */
export function bbRows(type: string): number {
  if (type === "breadboard-full") return 30;
  return 15;
}

/** power rail strips present? */
export function bbRails(type: string): boolean {
  return type !== "breadboard-mini";
}

/** total terminal count for the type */
export function bbTermCount(type: string): number {
  const sig = bbRows(type) * 10;
  return bbRails(type) ? sig + bbRows(type) * 4 : sig;
}

/** rail term index base (after signal holes), or -1 when the term is signal */
function railBase(type: string, term: number): number {
  return term >= bbRows(type) * 10 ? bbRows(type) * 10 : -1;
}

/**
 * Internal tie-group key for a terminal — holes sharing a key are one node
 * (5-hole strip across the row, or a whole rail run).
 */
export function bbGroupOf(type: string, term: number): string {
  const rows = bbRows(type);
  if (term < rows * 10) {
    const r = Math.floor(term / 10);
    const bank = term % 10 < 5 ? "T" : "B"; // a-e and f-j are separate strips
    return `S${r}${bank}`;
  }
  const base = railBase(type, term);
  const i = term - base; //0..rows-1 top+, rows.. top−, …
  if (i < rows) return "R+T";
  if (i < rows * 2) return "R-T";
  if (i < rows * 3) return "R+B";
  return "R-B";
}

/**
 * Local (unrotated) position of a hole relative to the device centre.
 * Signal rows run along X; a-e above the centre channel, f-j below.
 * Rails sit at the top/bottom edges (outer stripe = full−/+ ordering per art).
 */
export function bbHolePos(type: string, term: number): { x: number; y: number } {
  const rows = bbRows(type);
  const pitch = BB_PITCH;
  const xAt = (r: number) => (r - (rows - 1) / 2) * pitch;
  if (term < rows * 10) {
    const r = Math.floor(term / 10);
    const c = term % 10;
    const y = c < 5 ? -24.5 + c * pitch : 2.5 + (c - 5) * pitch;
    return { x: xAt(r), y };
  }
  const i = term - rows * 10;
  const r = i % rows;
  const strip = Math.floor(i / rows); //0 top+,1 top−,2 bottom+,3 bottom−
  const y = strip === 0 ? -33 : strip === 1 ? -38.5 : strip === 2 ? 38.5 : 33;
  return { x: xAt(r), y };
}

/** footprint half-sizes for hit-testing / selection rings / routing obstacles */
export function bbFootprint(type: string): { w: number; h: number } {
  const rows = bbRows(type);
  const w = ((rows - 1) * BB_PITCH) / 2 + 6;
  const h = bbRails(type) ? 44 : 30;
  return { w, h };
}
