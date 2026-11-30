// Schema-driven §13 property fields for types that use the generic renderer.
// Complex operator panels (VFD, PLC, process sensors…) stay specialised JSX
// in Chrome.tsx and are listed here as `special` for documentation only.
// Adding a simple component later = one entry in this file, no panel code.

import type { ParamField } from "./types";

export const PARAM_FIELDS: Record<string, ParamField[]> = {
  // -- General / power sources (§13 + §4 voltage settings) --
  source: [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 24 },
  ],
  "ac-source": [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 230 },
  ],
  battery: [
    { key: "v", kind: "number", label: "Voltage (V)", unit: "V", min: 1, max: 1000, def: 24 },
  ],
  // -- passives --
  resistor: [
    { key: "r", kind: "number", label: "Resistance (Ω)", unit: "Ω", min: 1, max: 10_000_000, def: 100 },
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
