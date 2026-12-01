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
  // -- §2 live inputs (E3): value sliders emphasised while running --
  "slide-switch": [
    {
      key: "on",
      kind: "select",
      label: "Contact",
      options: [
        { value: 0, label: "Open" },
        { value: 1, label: "Closed" },
      ],
      def: 0,
      live: true,
    },
  ],
  ldr: [{ key: "lux", kind: "slider", label: "Light level", min: 0, max: 100, step: 1, def: 20, unit: "%", live: true }],
  photodiode: [{ key: "light", kind: "slider", label: "Light", min: 0, max: 100, step: 1, def: 0, unit: "%", live: true }],
  "ambient-light": [{ key: "lux", kind: "slider", label: "Ambient light", min: 0, max: 100, step: 1, def: 50, unit: "%", live: true }],
  "flex-sensor": [{ key: "bend", kind: "slider", label: "Bend", min: 0, max: 100, step: 1, def: 0, unit: "%", live: true }],
  "force-sensor": [{ key: "force", kind: "slider", label: "Force", min: 0, max: 100, step: 1, def: 0, unit: "%", live: true }],
  "ir-sensor": [
    {
      key: "rx",
      kind: "select",
      label: "IR beam",
      options: [
        { value: 0, label: "No signal" },
        { value: 1, label: "Receiving" },
      ],
      def: 0,
      live: true,
    },
  ],
  ultrasonic: [
    { key: "dist", kind: "slider", label: "Distance", min: 0, max: 200, step: 1, def: 100, unit: "cm", live: true },
    { key: "sp", kind: "number", label: "Trigger below (cm)", unit: "cm", min: 1, max: 200, def: 20 },
  ],
  pir: [
    {
      key: "motion",
      kind: "select",
      label: "Motion",
      options: [
        { value: 0, label: "None" },
        { value: 1, label: "Detected" },
      ],
      def: 0,
      live: true,
    },
  ],
  "tilt-switch": [
    {
      key: "tilt",
      kind: "select",
      label: "Gravity",
      options: [
        { value: 0, label: "Upright (open)" },
        { value: 1, label: "Tilted (closed)" },
      ],
      def: 0,
      live: true,
    },
  ],
  "tilt-switch-2": [
    {
      key: "tilt",
      kind: "select",
      label: "Gravity",
      options: [
        { value: 0, label: "Tilted (closed)" },
        { value: 1, label: "Upright (open)" },
      ],
      def: 0,
      live: true,
    },
  ],
  tmp36: [{ key: "t", kind: "slider", label: "Temperature", min: -40, max: 125, step: 1, def: 20, unit: "°C", live: true }],
  "gas-sensor": [
    { key: "ppm", kind: "slider", label: "Gas level", min: 0, max: 2000, step: 10, def: 0, unit: "ppm", live: true },
    { key: "sp", kind: "number", label: "Alarm above (ppm)", unit: "ppm", min: 10, max: 2000, def: 500 },
  ],
  "dip-switch": [
    { key: "d1", kind: "select", label: "Pole 1", options: [{ value: 0, label: "OFF" }, { value: 1, label: "ON" }], def: 0, live: true },
    { key: "d2", kind: "select", label: "Pole 2", options: [{ value: 0, label: "OFF" }, { value: 1, label: "ON" }], def: 0, live: true },
    { key: "d3", kind: "select", label: "Pole 3", options: [{ value: 0, label: "OFF" }, { value: 1, label: "ON" }], def: 0, live: true },
  ],
  "keypad-4x4": [
    { kind: "hint", text: "Press a key below while the simulation runs — it bridges that key's row and column." },
  ],
  // -- §3 outputs (E6) --
  led: [
    {
      key: "color",
      kind: "select",
      label: "Colour",
      options: [
        { value: 0, label: "Red" },
        { value: 1, label: "Green" },
        { value: 2, label: "Yellow" },
        { value: 3, label: "Blue" },
        { value: 4, label: "White" },
        { value: 5, label: "Amber" },
      ],
      def: 0,
      live: true,
    },
    { key: "vf", kind: "number", label: "Forward voltage", unit: "V", min: 0.5, max: 4, step: 0.1, def: 2 },
  ],
  "rgb-led": [
    { kind: "hint", text: "Drive R / G / B anodes (common cathode to GND) — the lit colour follows the conducting channels." },
  ],
  bulb: [{ key: "w", kind: "number", label: "Power", unit: "W", min: 1, max: 500, def: 40 }],
  neopixel: [{ key: "hue", kind: "slider", label: "Colour hue", min: 0, max: 360, step: 1, def: 0, unit: "°", live: true }],
  "neopixel-strip": [{ key: "hue", kind: "slider", label: "Colour hue", min: 0, max: 360, step: 1, def: 200, unit: "°", live: true }],
  servo: [{ key: "angle", kind: "slider", label: "Angle", min: 0, max: 180, step: 1, def: 90, unit: "°", live: true }],
  gearmotor: [{ key: "ratio", kind: "number", label: "Gear ratio", unit: ":1", min: 1, max: 500, def: 30 }],
  "motor-encoder": [{ key: "ppr", kind: "number", label: "Pulses / rev", unit: "ppr", min: 1, max: 1024, def: 16 }],
  "ir-remote": [
    {
      key: "btn",
      kind: "select",
      label: "Button",
      options: [
        { value: 0, label: "Released (off)" },
        { value: 1, label: "Pressed (transmit)" },
      ],
      def: 0,
      live: true,
    },
    { key: "v", kind: "number", label: "Battery", unit: "V", min: 1, max: 12, step: 0.5, def: 3 },
  ],
  seg7: [{ kind: "hint", text: "Common cathodes to GND; drive segment anodes a…dp to light them. CC1/CC2 are tied together." }],
  "lcd16x2": [{ kind: "hint", text: "Power VSS/GND + VDD; set the two text lines in the panel below. Control/data pins are pass-through." }],
  "breadboard-full": [{ kind: "hint", text: "30 rows ×10 holes (a–e / f–j strips) +4 power rails. Strip holes are one node; the centre channel splits the banks." }],
  "breadboard-half": [{ kind: "hint", text: "15 rows ×10 holes +4 power rails — same tie strips as the full board." }],
  "breadboard-mini": [{ kind: "hint", text: "15 rows ×10 holes, no power rails —5-hole strips across each row." }],
  "header-8": [{ kind: "hint", text: "Eight independent tie points — every pin is its own node (solder-free breakout)." }],
  "usb-a": [{ kind: "hint", text: "Pass-through USB-A: VBUS/GND power + D−/D+ data — each pin its own node." }],
  "jumper": [{ kind: "hint", text: "Permanently closed link (~0 Ω) — a removable wire between two nodes." }],
  "and-gate": [{ kind: "hint", text: "Y = A·B — HIGH when both inputs ≥ 2.5 V." }],
  "or-gate": [{ kind: "hint", text: "Y = A+B — HIGH when either input ≥ 2.5 V." }],
  "xor-gate": [{ kind: "hint", text: "Y = A⊕B — HIGH when the inputs differ." }],
  "nand-gate": [{ kind: "hint", text: "Y = ¬(A·B) — inverted AND." }],
  "nor-gate": [{ kind: "hint", text: "Y = ¬(A+B) — inverted OR." }],
  "not-gate": [{ kind: "hint", text: "Y = ¬A — logic inverter." }],
  "schmitt": [{ kind: "hint", text: "Inverting Schmitt: output goes LOW at ≥ 3.0 V, HIGH at ≤ 2.0 V (noise latch)." }],
  "adder": [{ kind: "hint", text: "S = A⊕B, CO = A·B — binary half adder." }],
  "decoder": [{ kind: "hint", text: "BCD inputs D0..D3 (LSB first) decode to common-cathode segments a..g." }],
  "jk-ff": [{ kind: "hint", text: "Rising-edge JK: J=K=0 hold, 10 set, 01 reset, 11 toggle." }],
  "d-ff": [{ kind: "hint", text: "Rising-edge D: Q samples D at every CLK rising edge." }],
  "sr-latch": [{ kind: "hint", text: "S sets Q, R resets Q; S=R=1 is forbidden (Q=Q'=0)." }],
  "counter": [{ kind: "hint", text: "Binary up-counter: increments on CLK rising edge; RST HIGH clears to0." }],
  "shift-reg": [{ kind: "hint", text: "Shifts SER into Q0 on CLK rising edge; each Qn+1 ← Qn." }],
  "johnson": [{ kind: "hint", text: "Twisted ring: on CLK rising Q0←¬Q3, Q1←Q0, Q2←Q1, Q3←Q2." }],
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
  "keypad-4x4",
  "lcd16x2",
  "vfd",
  "plc",
  "proximity-sensor",
  "photo-sensor",
  "pressure-sensor",
  "level-sensor",
  "pt100",
  "overload",
] as const;
