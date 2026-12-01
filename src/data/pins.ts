// P6 — shared pin geometry: single source for terminalPos (wiring), pictorial
// art and3-D studs. Types without an entry use the generic layout in routing
// (term0/1 on the sides at ±30,0; extra pins spread across top/bottom ±31).
export interface PinPos {
  x: number;
  y: number;
}

/** local (pre-rotation, pre-flip) pin positions, index = terminal id */
export const PIN_LAYOUTS: Record<string, PinPos[]> = {
  // §11 combinational gates — inputs left, output right
  "and-gate": [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: 0 }],
  "or-gate": [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: 0 }],
  "xor-gate": [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: 0 }],
  "nand-gate": [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: 0 }],
  "nor-gate": [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: 0 }],
  // half adder
  adder: [{ x: -30, y: -9 }, { x: -30, y: 9 }, { x: 30, y: -9 }, { x: 30, y: 9 }],
  // BCD →7-seg decoder:4 inputs left, segments right
  decoder: [
    { x: -30, y: -18 }, { x: -30, y: -6 }, { x: -30, y: 6 }, { x: -30, y: 18 },
    { x: 30, y: -24 }, { x: 30, y: -16 }, { x: 30, y: -8 }, { x: 30, y: 0 },
    { x: 30, y: 8 }, { x: 30, y: 16 }, { x: 30, y: 24 },
  ],
  // §11 sequential — control/input left, Q outputs right
  "jk-ff": [
    { x: -30, y: -13 }, { x: -30, y: 0 }, { x: -30, y: 13 },
    { x: 30, y: -7 }, { x: 30, y: 7 },
  ],
  "d-ff": [
    { x: -30, y: -8 }, { x: -30, y: 8 },
    { x: 30, y: -8 }, { x: 30, y: 8 },
  ],
  "sr-latch": [
    { x: -30, y: -8 }, { x: -30, y: 8 },
    { x: 30, y: -8 }, { x: 30, y: 8 },
  ],
  counter: [
    { x: -30, y: -10 }, { x: -30, y: 10 },
    { x: 30, y: -18 }, { x: 30, y: -6 }, { x: 30, y: 6 }, { x: 30, y: 18 },
  ],
  "shift-reg": [
    { x: -30, y: -10 }, { x: -30, y: 10 },
    { x: 30, y: -18 }, { x: 30, y: -6 }, { x: 30, y: 6 }, { x: 30, y: 18 },
  ],
  johnson: [
    { x: -30, y: -12 },
    { x: 30, y: -18 }, { x: 30, y: -6 }, { x: 30, y: 6 }, { x: 30, y: 18 },
  ],
  // §10 connectors
  "header-8": [
    { x: -24, y: -31 }, { x: -8, y: -31 }, { x: 8, y: -31 }, { x: 24, y: -31 },
    { x: -24, y: 31 }, { x: -8, y: 31 }, { x: 8, y: 31 }, { x: 24, y: 31 },
  ],
  "usb-a": [
    { x: -18, y: 31 }, { x: -6, y: 31 }, { x: 6, y: 31 }, { x: 18, y: 31 },
  ],
};

/** custom local pin position, or null → caller falls back to the generic layout */
export function pinLocal(type: string, term: number): PinPos | null {
  const layout = PIN_LAYOUTS[type];
  if (!layout) return null;
  return layout[term] ?? null;
}
