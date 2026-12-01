// Device catalog — our own names, categories and artwork metadata.
// Covers every public category of the reference product; all parts free.
// `sim` marks what the solver understands today (grows with M2/M3/M4).
import type { DeviceType } from "../state/store";
import { bbRows, bbRails, type BbType } from "./breadboard";
import { AR } from "../i18n/components";

/** terminal electrical kind — drives auto-colour (G4) and compat hints */
export type TermKind = "pwr+" | "gnd" | "sig";

export interface LibItem {
  type: DeviceType;
  label: string;
  meta: string;
  category: string;
  prefix: string;
  sim: boolean;
  /** terminal labels indexed by terminal number (most devices: 2) */
  terms: string[];
  /** optional terminal kinds aligned with terms — auto-colour + compat */
  kinds?: TermKind[];
}


/** breadboard terms/kinds — generated from the §5 hole scheme */
function bbEntry(type: BbType, label: string, meta: string) {
  const rows = bbRows(type);
  const terms: string[] = [];
  const kinds: TermKind[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < 10; c++) {
      terms.push(`${String.fromCharCode(97 + (c % 5))}${r + 1}${c >= 5 ? "'" : ""}`);
      kinds.push("sig");
    }
  if (bbRails(type)) {
    for (const k of ["pwr+", "gnd", "pwr+", "gnd"] as const) // strip order: top+, top−, bottom+, bottom−
      for (let r = 0; r < rows; r++) {
        terms.push(`R${k === "pwr+" ? "+" : "-"}${r + 1}`);
        kinds.push(k);
      }
  }
  return { type, label, meta, category: "Connection" as const, prefix: "BB", sim: true, terms, kinds };
}

export const LIBRARY: LibItem[] = [
  // ---- Power ----
  { type: "source", label: "DC source", meta: "24 V control supply", category: "Power", prefix: "V", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "ac-source", label: "AC source", meta: "single-phase supply", category: "Power", prefix: "U", sim: true, terms: ["L", "N"], kinds: ["pwr+", "gnd"] },
  { type: "ground", label: "Ground", meta: "PE reference", category: "Power", prefix: "PE", sim: true, terms: ["PE", "—"], kinds: ["gnd", "gnd"] },
  { type: "transformer-1p", label: "Transformer 1-phase", meta: "control transformer", category: "Power", prefix: "TC", sim: false, terms: ["H1", "H2"] },
  { type: "transformer-3p", label: "Transformer 3-phase", meta: "power transformer", category: "Power", prefix: "TM", sim: false, terms: ["H1", "H2"] },
  { type: "battery", label: "Battery", meta: "DC backup", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "battery-9v", label: "Battery, 9 V", meta: "PP3 block cell", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "battery-aa", label: "Battery, AA", meta: "1.5 V cell", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "battery-aaa", label: "Battery, AAA", meta: "1.5 V cell", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "battery-1.5v", label: "Battery, 1.5 V", meta: "single cell", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "coin-cell", label: "Coin cell", meta: "CR2032, 3 V", category: "Power", prefix: "BT", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "potato", label: "Potato cell", meta: "bio battery", category: "Power", prefix: "CEL", sim: true, terms: ["Cu", "Zn"], kinds: ["pwr+", "gnd"] },
  { type: "lemon", label: "Lemon cell", meta: "bio battery", category: "Power", prefix: "CEL", sim: true, terms: ["Cu", "Zn"], kinds: ["pwr+", "gnd"] },
  { type: "generator", label: "Generator set", meta: "genset", category: "Power", prefix: "GEN", sim: true, terms: ["L1", "L2"], kinds: ["pwr+", "pwr+"] },
  // ---- Controls ----
  { type: "button", label: "Push button, NO", meta: "momentary, starts", category: "Controls", prefix: "S", sim: true, terms: ["1", "2"] },
  { type: "button-nc", label: "Push button, NC", meta: "momentary, stops", category: "Controls", prefix: "S", sim: true, terms: ["1", "2"] },
  { type: "estop", label: "Emergency stop", meta: "mushroom head, NC", category: "Controls", prefix: "SB", sim: true, terms: ["11", "12"] },
  { type: "selector", label: "Selector switch", meta: "hand / off / auto", category: "Controls", prefix: "SA", sim: true, terms: ["13", "14"] },
  { type: "switch-2way", label: "Two-way switch", meta: "lighting changeover", category: "Controls", prefix: "SW", sim: true, terms: ["1", "2"] },
  { type: "keyswitch", label: "Key switch", meta: "locked mode select", category: "Controls", prefix: "SK", sim: true, terms: ["1", "2"] },
  // ---- Indicators ----
  { type: "lamp", label: "Pilot light, green", meta: "run indication", category: "Indicators", prefix: "H", sim: true, terms: ["X1", "X2"] },
  { type: "lamp-amber", label: "Pilot light, amber", meta: "warning indication", category: "Indicators", prefix: "H", sim: true, terms: ["X1", "X2"] },
  { type: "buzzer", label: "Buzzer", meta: "audible alarm", category: "Indicators", prefix: "BZ", sim: true, terms: ["A1", "A2"] },
  { type: "beacon", label: "Stack beacon", meta: "tower light", category: "Indicators", prefix: "YL", sim: true, terms: ["A1", "A2"] },
  // ---- Switching ----
  { type: "contactor", label: "Contactor", meta: "3 main NO contacts", category: "Switching", prefix: "KM", sim: false, terms: ["1", "2"] },
  { type: "contactor-rev", label: "Reversing contactor", meta: "pair for motor reverse", category: "Switching", prefix: "KMR", sim: false, terms: ["1", "2"] },
  { type: "relay", label: "Control relay", meta: "general purpose", category: "Switching", prefix: "KA", sim: false, terms: ["A1", "A2"] },
  { type: "aux-no", label: "Aux contact, NO", meta: "mirror contact", category: "Switching", prefix: "KM", sim: false, terms: ["13", "14"] },
  { type: "aux-nc", label: "Aux contact, NC", meta: "mirror contact", category: "Switching", prefix: "KM", sim: true, terms: ["21", "22"] },
  { type: "changeover", label: "Changeover contact", meta: "SPDT transfer", category: "Switching", prefix: "KA", sim: false, terms: ["C", "NO"] },
  // ---- Protection ----
  { type: "fuse", label: "Fuse", meta: "cylinder cartridge", category: "Protection", prefix: "FU", sim: true, terms: ["1", "2"] },
  { type: "breaker-1p", label: "Breaker 1P", meta: "miniature breaker", category: "Protection", prefix: "QF", sim: true, terms: ["1", "2"] },
  { type: "breaker-3p", label: "Breaker 3P", meta: "three-pole MCB", category: "Protection", prefix: "QF", sim: true, terms: ["1", "2"] },
  { type: "mccb", label: "Breaker MCCB", meta: "molded case, adjustable", category: "Protection", prefix: "QF", sim: true, terms: ["1", "2"] },
  { type: "overload", label: "Overload relay", meta: "motor protection", category: "Protection", prefix: "FR", sim: true, terms: ["95", "96"] },
  { type: "surge", label: "Surge protector", meta: "SPD type 2", category: "Protection", prefix: "FSP", sim: true, terms: ["L", "PE"], kinds: ["pwr+", "gnd"] },
  { type: "rccb", label: "Residual current device", meta: "30 mA RCCB", category: "Protection", prefix: "QF", sim: true, terms: ["1", "2"] },
  // ---- Passives ----
  { type: "resistor", label: "Resistor", meta: "load / divider", category: "Passives", prefix: "R", sim: true, terms: ["1", "2"] },
  { type: "capacitor", label: "Capacitor", meta: "filter / factor", category: "Passives", prefix: "C", sim: true, terms: ["1", "2"] },
  { type: "cap-polar", label: "Capacitor, polarized", meta: "electrolytic", category: "Passives", prefix: "C", sim: true, terms: ["+", "−"] },
  { type: "diode", label: "Diode", meta: "silicon rectifier", category: "Passives", prefix: "D", sim: true, terms: ["A", "K"] },
  { type: "zener", label: "Zener diode", meta: "voltage reference", category: "Passives", prefix: "ZD", sim: true, terms: ["A", "K"] },
  { type: "inductor", label: "Inductor", meta: "choke", category: "Passives", prefix: "L", sim: true, terms: ["1", "2"] },
  { type: "potentiometer", label: "Potentiometer", meta: "adjustable divider", category: "Passives", prefix: "RV", sim: true, terms: ["1", "2"] },
  { type: "thermistor", label: "Thermistor", meta: "NTC inrush guard", category: "Passives", prefix: "PTC", sim: true, terms: ["1", "2"] },
  // -- §2 inputs: live-interactive sensors & switches (E3) --
  { type: "slide-switch", label: "Slide switch", meta: "manual SPST", category: "Controls", prefix: "SS", sim: true, terms: ["1", "2"] },
  { type: "ldr", label: "Photoresistor (LDR)", meta: "light → resistance", category: "Sensors", prefix: "B", sim: true, terms: ["1", "2"] },
  { type: "photodiode", label: "Photodiode", meta: "light → current", category: "Sensors", prefix: "B", sim: true, terms: ["1", "2"] },
  { type: "ambient-light", label: "Ambient light sensor", meta: "room light level", category: "Sensors", prefix: "B", sim: true, terms: ["1", "2"] },
  { type: "flex-sensor", label: "Flex sensor", meta: "bend → resistance", category: "Sensors", prefix: "FS", sim: true, terms: ["1", "2"] },
  { type: "force-sensor", label: "Force sensor (FSR)", meta: "pressure → resistance", category: "Sensors", prefix: "FS", sim: true, terms: ["1", "2"] },
  { type: "ir-sensor", label: "IR receiver", meta: "beam detected", category: "Sensors", prefix: "B", sim: true, terms: ["OUT", "GND"] },
  { type: "ultrasonic", label: "Ultrasonic sensor", meta: "distance trigger", category: "Sensors", prefix: "US", sim: true, terms: ["SIG", "GND"] },
  { type: "pir", label: "PIR motion sensor", meta: "motion detect", category: "Sensors", prefix: "PIR", sim: true, terms: ["OUT", "GND"] },
  { type: "tilt-switch", label: "Tilt switch", meta: "gravity, NO", category: "Sensors", prefix: "TS", sim: true, terms: ["1", "2"] },
  { type: "tilt-switch-2", label: "Tilt switch, NC", meta: "gravity, closed", category: "Sensors", prefix: "TS", sim: true, terms: ["1", "2"] },
  { type: "tmp36", label: "TMP36 temperature", meta: "analog °C sensor", category: "Sensors", prefix: "TT", sim: true, terms: ["1", "2"] },
  { type: "gas-sensor", label: "Gas sensor (MQ)", meta: "ppm threshold", category: "Sensors", prefix: "GS", sim: true, terms: ["1", "2"] },
  { type: "keypad-4x4", label: "Keypad 4×4", meta: "matrix keyboard", category: "Controls", prefix: "KP", sim: true, terms: ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"] },
  { type: "dip-switch", label: "DIP switch,3-pole", meta: "DIP ×3", category: "Controls", prefix: "SW", sim: true, terms: ["1", "2", "3", "4", "5", "6"] },
  { type: "led", label: "LED", meta: "5 mm indicator diode", category: "Indicators", prefix: "LED", sim: true, terms: ["A", "K"] },
  { type: "rgb-led", label: "RGB LED", meta: "common cathode,3 channels", category: "Indicators", prefix: "RGB", sim: true, terms: ["R", "G", "B", "CC"], kinds: ["sig", "sig", "sig", "gnd"] },
  { type: "bulb", label: "Light bulb", meta: "incandescent filament", category: "Indicators", prefix: "HL", sim: true, terms: ["1", "2"] },
  { type: "neopixel", label: "NeoPixel (WS2812)", meta: "single addressable pixel", category: "Indicators", prefix: "NP", sim: true, terms: ["VCC", "GND", "DIN", "DOUT"], kinds: ["pwr+", "gnd", "sig", "sig"] },
  { type: "neopixel-strip", label: "NeoPixel strip ×8", meta: "8 addressable pixels", category: "Indicators", prefix: "NPS", sim: true, terms: ["VCC", "GND", "DIN", "DOUT"], kinds: ["pwr+", "gnd", "sig", "sig"] },
  { type: "servo", label: "Servo motor", meta: "positional,0–180°", category: "Motors", prefix: "SM", sim: true, terms: ["V+", "GND", "CTRL"], kinds: ["pwr+", "gnd", "sig"] },
  { type: "gearmotor", label: "Gearmotor", meta: "DC + gearbox", category: "Motors", prefix: "MG", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "motor-encoder", label: "Motor with encoder", meta: "DC + quadrature AB", category: "Motors", prefix: "ME", sim: true, terms: ["M+", "M−", "EA", "EB"], kinds: ["pwr+", "gnd", "sig", "sig"] },
  { type: "ir-remote", label: "IR remote", meta: "button transmitter", category: "Controls", prefix: "IR", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "seg7", label: "7-segment display", meta: "common cathode,10 pins", category: "Indicators", prefix: "SD", sim: true, terms: ["a", "b", "c", "d", "e", "f", "g", "dp", "CC1", "CC2"] },
  { type: "lcd16x2", label: "LCD16×2", meta: "character display", category: "Indicators", prefix: "LCD", sim: true, terms: ["VSS", "VDD", "V0", "RS", "RW", "E", "D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "LED-", "LED+"], kinds: ["gnd", "pwr+", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "sig", "pwr+"] },
  bbEntry("breadboard-full", "Breadboard, full", "30 rows · rails"),
  bbEntry("breadboard-half", "Breadboard, half", "15 rows · rails"),
  bbEntry("breadboard-mini", "Breadboard, mini", "15 rows · no rails"),
  // ---- §10 Connectors ----
  { type: "header-8", label: "Pin header, 1×8", meta: "8 tie points", category: "Connectors", prefix: "HDR", sim: true, terms: ["1", "2", "3", "4", "5", "6", "7", "8"] },
  { type: "usb-a", label: "USB-A plug", meta: "4-pin connector", category: "Connectors", prefix: "USB", sim: true, terms: ["VBUS", "D-", "D+", "GND"], kinds: ["pwr+", "sig", "sig", "gnd"] },
  { type: "jumper", label: "Jumper link", meta: "closed shunt", category: "Connectors", prefix: "JP", sim: true, terms: ["1", "2"] },
  // ---- §11 Logic (E2, truth-table testable) ----
  { type: "and-gate", label: "AND gate", meta: "2-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "B", "Y"] },
  { type: "or-gate", label: "OR gate", meta: "2-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "B", "Y"] },
  { type: "xor-gate", label: "XOR gate", meta: "2-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "B", "Y"] },
  { type: "nand-gate", label: "NAND gate", meta: "2-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "B", "Y"] },
  { type: "nor-gate", label: "NOR gate", meta: "2-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "B", "Y"] },
  { type: "not-gate", label: "Inverter", meta: "1-input · truth table", category: "Logic", prefix: "G", sim: true, terms: ["A", "Y"] },
  { type: "schmitt", label: "Schmitt trigger", meta: "inverting · hysteresis", category: "Logic", prefix: "G", sim: true, terms: ["A", "Y"] },
  { type: "adder", label: "Half adder", meta: "2-input · truth table", category: "Logic", prefix: "ADD", sim: true, terms: ["A", "B", "S", "CO"] },
  { type: "decoder", label: "7-seg decoder", meta: "BCD → a…g", category: "Logic", prefix: "DEC", sim: true, terms: ["D0", "D1", "D2", "D3", "a", "b", "c", "d", "e", "f", "g"] },
  { type: "jk-ff", label: "JK flip-flop", meta: "rising-edge", category: "Logic", prefix: "FF", sim: true, terms: ["J", "K", "CLK", "Q", "Q'"] },
  { type: "d-ff", label: "D flip-flop", meta: "rising-edge", category: "Logic", prefix: "FF", sim: true, terms: ["D", "CLK", "Q", "Q'"] },
  { type: "sr-latch", label: "SR latch", meta: "level-sensitive", category: "Logic", prefix: "LAT", sim: true, terms: ["S", "R", "Q", "Q'"] },
  { type: "counter", label: "Counter, 4-bit", meta: "CLK / RST · Q0..Q3", category: "Logic", prefix: "CTR", sim: true, terms: ["CLK", "RST", "Q0", "Q1", "Q2", "Q3"] },
  { type: "shift-reg", label: "Shift register", meta: "4-bit serial", category: "Logic", prefix: "SHF", sim: true, terms: ["CLK", "SER", "Q0", "Q1", "Q2", "Q3"] },
  { type: "johnson", label: "Johnson counter", meta: "4-bit twisted ring", category: "Logic", prefix: "JON", sim: true, terms: ["CLK", "Q0", "Q1", "Q2", "Q3"] },
  // ---- Motors ----
  { type: "motor", label: "Motor, 3-phase", meta: "6/9/12-lead induction", category: "Motors", prefix: "M", sim: false, terms: ["U1", "W1"] },
  { type: "motor-1ph", label: "Motor, 1-phase", meta: "with capacitor", category: "Motors", prefix: "M", sim: false, terms: ["U", "Z"] },
  { type: "motor-dc", label: "Motor, DC", meta: "shunt wound", category: "Motors", prefix: "MD", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  // ---- Drives ----
  { type: "vfd", label: "Frequency inverter", meta: "VFD with keypad", category: "Drives", prefix: "U", sim: true, terms: ["U", "W", "L", "N", "DI1", "COM"] },
  { type: "servo-drive", label: "Servo drive", meta: "motion axis", category: "Drives", prefix: "SV", sim: false, terms: ["L1", "L2"] },
  // ---- Instruments ----
  { type: "multimeter", label: "Multimeter", meta: "V / A / Ω", category: "Instruments", prefix: "TQ", sim: true, terms: ["COM", "VΩ"] },
  { type: "clamp", label: "Clamp meter", meta: "non-contact current", category: "Instruments", prefix: "TQ", sim: true, terms: ["IN", "OUT"] },
  { type: "voltmeter", label: "Voltmeter", meta: "panel mount", category: "Instruments", prefix: "PV", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "ammeter", label: "Ammeter", meta: "panel mount", category: "Instruments", prefix: "PA", sim: true, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  // ---- Sensors ----
  { type: "pt100", label: "Temperature probe Pt100", meta: "RTD with transmitter", category: "Sensors", prefix: "TT", sim: false, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "pressure-sensor", label: "Pressure sensor", meta: "4–20 mA", category: "Sensors", prefix: "PT", sim: false, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "proximity-sensor", label: "Proximity switch", meta: "inductive NO", category: "Sensors", prefix: "SQ", sim: false, terms: ["BN", "BU"] },
  { type: "photo-sensor", label: "Photoelectric sensor", meta: "through-beam", category: "Sensors", prefix: "B", sim: false, terms: ["BN", "BU"] },
  { type: "level-sensor", label: "Level switch", meta: "float type", category: "Sensors", prefix: "LG", sim: false, terms: ["1", "2"] },
  // ---- Automation ----
  { type: "plc", label: "Compact PLC", meta: "ladder controller", category: "Automation", prefix: "PLC", sim: true, terms: ["L+", "M", "I0.0", "I0.1", "I0.2", "I0.3", "Q0.0", "Q0.1", "Q0.2", "Q0.3"] },
  { type: "plc-expansion", label: "PLC expansion", meta: "I/O module", category: "Automation", prefix: "EX", sim: false, terms: ["L", "N"] },
  { type: "analog-module", label: "Analog module", meta: "0–10 V / 4–20 mA", category: "Automation", prefix: "AM", sim: false, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  // ---- Connection ----
  { type: "terminal-block", label: "Terminal block", meta: "feed-through", category: "Connection", prefix: "XT", sim: true, terms: ["1", "2"] },
  { type: "junction-box", label: "Junction box", meta: "4-way connection", category: "Connection", prefix: "JX", sim: true, terms: ["1", "2"] },
  { type: "connector", label: "Plug connector", meta: "industrial plug", category: "Connection", prefix: "XS", sim: true, terms: ["L", "N"] },
  // ---- stone-polisher integration: their program's unique parts ----
  { type: "three-phase-supply", label: "Three-phase supply", meta: "400 V line-to-line", category: "Power", prefix: "PS", sim: false, terms: ["L1", "L2"] },
  { type: "digital-input", label: "Digital input", meta: "24 V discrete in", category: "Automation", prefix: "DI", sim: false, terms: ["L", "N"] },
  { type: "digital-output", label: "Digital output", meta: "24 V discrete out", category: "Automation", prefix: "DO", sim: false, terms: ["L", "N"] },
  { type: "analog-input", label: "Analog input", meta: "0–10 V / 4–20 mA in", category: "Automation", prefix: "AI", sim: false, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "analog-output", label: "Analog output", meta: "0–10 V / 4–20 mA out", category: "Automation", prefix: "AO", sim: false, terms: ["+", "−"], kinds: ["pwr+", "gnd"] },
  { type: "stone-sensor", label: "Stone sensor", meta: "presence detection", category: "Sensors", prefix: "SC", sim: false, terms: ["1", "2"] },
  { type: "water-flow-sensor", label: "Water flow sensor", meta: "flow monitoring", category: "Sensors", prefix: "FS", sim: false, terms: ["1", "2"] },
  { type: "thickness-sensor", label: "Thickness sensor", meta: "thickness measurement", category: "Sensors", prefix: "TS", sim: false, terms: ["1", "2"] },
];

export const CATEGORIES = [
  "Power",
  "Controls",
  "Connectors",
  "Logic",
  "Indicators",
  "Switching",
  "Protection",
  "Passives",
  "Motors",
  "Drives",
  "Instruments",
  "Sensors",
  "Automation",
  "Connection",
];

type TypeMeta = { short: string; prefix: string; terms: string[]; kinds?: TermKind[] };

const META: Record<string, TypeMeta> = Object.fromEntries(
  LIBRARY.map((l) => [
    l.type,
    {
      short: l.label.split(",")[0],
      prefix: l.prefix,
      terms: l.terms,
      ...(l.kinds ? { kinds: l.kinds } : {}),
    },
  ]),
);

export const TYPE_META: Record<string, TypeMeta> = META;

/** terminal labels for a device type (always an array, length = terminal count) */
export function termsOf(type: string): string[] {
  return TYPE_META[type]?.terms ?? ["1", "2"];
}

/** terminal kind for auto-colour: pwr+ (live supply), gnd, or sig (default) */
export function kindOf(type: string, term: number): TermKind {
  return TYPE_META[type]?.kinds?.[term] ?? "sig";
}

/** how many terminals a type exposes (2 for almost everything) */
export function termCount(type: string): number {
  return termsOf(type).length;
}

export function matches(item: LibItem, q: string): boolean {
  if (!q) return true;
  const s = q.toLowerCase();
  const ar = AR[item.type];
  return (
    item.label.toLowerCase().includes(s) ||
    item.meta.toLowerCase().includes(s) ||
    item.category.toLowerCase().includes(s) ||
    (ar?.label.toLowerCase().includes(s) ?? false) ||
    (ar?.meta?.toLowerCase().includes(s) ?? false)
  );
}
