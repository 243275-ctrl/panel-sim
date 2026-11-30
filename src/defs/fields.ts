// Schema-driven §13 property fields for types that use the generic renderer.
// Complex operator panels (VFD, PLC, process sensors…) stay specialised JSX
// in Chrome.tsx and are listed here as `special` for documentation only.
// Adding a simple component later = one entry in this file, no panel code.

import type { ParamField } from "./types";

export const PARAM_FIELDS: Record<string, ParamField[]> = {
  // -- General / power sources (§13 + §4 voltage settings) --
  source: [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 24, live: true },
  ],
  "ac-source": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 230, live: true },
  ],
  battery: [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 24, live: true },
  ],
  // -- §4 cells & bio batteries (E3: tweak while running) --
  "battery-9v": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 20, step: 0.1, def: 9, live: true },
  ],
  "battery-aa": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 0.5, max: 2, step: 0.1, def: 1.5, live: true },
  ],
  "battery-aaa": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 0.5, max: 2, step: 0.1, def: 1.5, live: true },
  ],
  "battery-1.5v": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 0.5, max: 2, step: 0.1, def: 1.5, live: true },
  ],
  "coin-cell": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 5, step: 0.1, def: 3, live: true },
  ],
  potato: [
    { key: "v", kind: "number", label: "EMF (V)", unit: "V", min: 0.2, max: 2, step: 0.1, def: 0.9, live: true },
    { key: "rint", kind: "number", label: "Internal R (Ω)", unit: "Ω", min: 1, max: 5000, def: 400, live: true },
  ],
  lemon: [
    { key: "v", kind: "number", label: "EMF (V)", unit: "V", min: 0.2, max: 2, step: 0.1, def: 0.9, live: true },
    { key: "rint", kind: "number", label: "Internal R (Ω)", unit: "Ω", min: 1, max: 5000, def: 250, live: true },
  ],
  // -- passives --
  resistor: [
    { key: "r", kind: "number", label: "Resistance (Ω)", unit: "Ω", min: 1, max: 10_000_000, def: 100 },
  ],
  capacitor: [
    { key: "c", kind: "number", label: "Capacitance (µF)", unit: "µF", min: 1, max: 100_000, def: 100, live: true },
  ],
  inductor: [
    { key: "l", kind: "number", label: "Inductance (H)", unit: "H", min: 0.001, max: 10, step: 0.01, def: 0.1 },
  ],
  "cap-polar": [
    { key: "c", kind: "number", label: "Capacitance (µF)", unit: "µF", min: 1, max: 100_000, def: 100, live: true },
  ],
  diode: [
    { key: "vf", kind: "number", label: "Forward drop (V)", unit: "V", min: 0.1, max: 1.5, step: 0.1, def: 0.7 },
  ],
  zener: [
    { key: "vz", kind: "number", label: "Zener voltage (V)", unit: "V", min: 0.5, max: 100, step: 0.1, def: 5.1 },
  ],
  lamp: [
    { key: "r", kind: "number", label: "Resistance (Ω)", unit: "Ω", min: 1, max: 10_000_000, def: 100 },
  ],
  // -- motors --
  motor: [
    {
      key: "connection",
      kind: "select",
      label: "Motor connection",
      options: [
        { value: 6, label: "6-lead" },
        { value: 9, label: "9-lead" },
        { value: 12, label: "12-lead" },
      ],
      def: 12,
    },
  ],
  // -- controls hint --
  button: [
    {
      kind: "hint",
      text: "Hold this button with the pointer while the simulation runs to close the contact.",
    },
  ],
};

/** Types whose properties panel keeps custom JSX (documented, not schema). */
export const SPECIAL_PANELS = [
  "vfd",
  "plc",
  "proximity-sensor",
  "photo-sensor",
  "pressure-sensor",
  "level-sensor",
  "pt100",
  "overload",
] as const;
