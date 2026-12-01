// Pictorial device artwork v2 — our own drawings (no assets from any product).
// Coordinate contract: wire tabs at (±30, 0), art centred at origin (~76×64 box).
// Material system: shared gradients/filters (identical defs, first-wins) give
// brushed metal, glossy plastic, glass lenses, drop shadows and lamp glow.
// Light direction is top-left everywhere for a consistent studio look.
import type { DeviceType } from "../state/store";
import { pinLocal } from "../data/pins";
/* stone-polisher-simulator icons (user's own repo), recolored - scripts/recolor-stone-icons.py */
import iconThreePhase from "./icons/three-phase-supply.png?inline";
import iconDigitalIn from "./icons/digital-input.png?inline";
import iconDigitalOut from "./icons/digital-output.png?inline";
import iconAnalogIn from "./icons/analog-input.png?inline";
import iconAnalogOut from "./icons/analog-output.png?inline";
import iconStone from "./icons/stone-sensor.png?inline";
import iconFlow from "./icons/water-flow-sensor.png?inline";
import iconThickness from "./icons/thickness-sensor.png?inline";
import iconRelay from "./icons/relay.png?inline";
import iconButton from "./icons/button.png?inline";
import iconButtonNc from "./icons/button-nc.png?inline";
import iconEstop from "./icons/estop.png?inline";
import iconSource from "./icons/source.png?inline";
import iconTerminal from "./icons/terminal-block.png?inline";
import iconOverload from "./icons/overload.png?inline";

const C = {
  dark: "#3d4852",
  darker: "#2d3339",
  black: "#22262a",
  face: "#f4f6f8",
  white: "#ffffff",
  metal: "#c2c9d0",
  metal2: "#aab4bd",
  red: "#d64545",
  redDark: "#b23434",
  green: "#2f9e5f",
  greenDark: "#227a49",
  amber: "#e8a33d",
  blue: "#2b6cb0",
  copper: "#c98a4b",
  lcd: "#b8c9a8",
  lcdDark: "#0f2417",
  lcdGreen: "#57d98a",
  cyan: "#7fd7ff",
};

/** Shared material defs — every DeviceArt instance embeds the same block;
 * url(#…) resolves to the first copy, all identical, so it stays valid. */
function ArtDefs() {
  return (
    <defs>
      <linearGradient id="ps-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef1f4" />
        <stop offset="0.4" stopColor="#cdd4da" />
        <stop offset="0.6" stopColor="#b6bec6" />
        <stop offset="1" stopColor="#98a2ab" />
      </linearGradient>
      <linearGradient id="ps-metal-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9aa4ad" />
        <stop offset="0.5" stopColor="#e6eaee" />
        <stop offset="1" stopColor="#9aa4ad" />
      </linearGradient>
      <linearGradient id="ps-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2f4f6" />
        <stop offset="0.45" stopColor="#dde3e8" />
        <stop offset="1" stopColor="#c2cad1" />
      </linearGradient>
      <linearGradient id="ps-face" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#e3e8ec" />
      </linearGradient>
      <linearGradient id="ps-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#55616d" />
        <stop offset="0.5" stopColor="#3d4852" />
        <stop offset="1" stopColor="#2d3339" />
      </linearGradient>
      <linearGradient id="ps-red" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ef7a7a" />
        <stop offset="0.45" stopColor="#d64545" />
        <stop offset="1" stopColor="#a82f2f" />
      </linearGradient>
      <linearGradient id="ps-green" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5cc98d" />
        <stop offset="0.45" stopColor="#2f9e5f" />
        <stop offset="1" stopColor="#1f7a49" />
      </linearGradient>
      <linearGradient id="ps-amber" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f4c26a" />
        <stop offset="0.45" stopColor="#e8a33d" />
        <stop offset="1" stopColor="#c07d1c" />
      </linearGradient>
      <linearGradient id="ps-blue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5796dd" />
        <stop offset="0.45" stopColor="#2b6cb0" />
        <stop offset="1" stopColor="#1c4f86" />
      </linearGradient>
      <linearGradient id="ps-copper" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8b57a" />
        <stop offset="0.5" stopColor="#c98a4b" />
        <stop offset="1" stopColor="#a06a35" />
      </linearGradient>
      <radialGradient id="ps-gloss" cx="0.35" cy="0.28" r="0.8">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.18" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ps-lcd" cx="0.4" cy="0.35" r="0.9">
        <stop offset="0" stopColor="#dfeccd" />
        <stop offset="1" stopColor="#a8bd92" />
      </radialGradient>
      <radialGradient id="ps-lensG" cx="0.35" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#8ee8b5" />
        <stop offset="0.55" stopColor="#2f9e5f" />
        <stop offset="1" stopColor="#186b3f" />
      </radialGradient>
      <radialGradient id="ps-lensA" cx="0.35" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#ffd98f" />
        <stop offset="0.55" stopColor="#e8a33d" />
        <stop offset="1" stopColor="#b0741a" />
      </radialGradient>
      <radialGradient id="ps-lensR" cx="0.35" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#ffb1a8" />
        <stop offset="0.55" stopColor="#d64545" />
        <stop offset="1" stopColor="#9e2b2b" />
      </radialGradient>
      <filter id="ps-sh" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" floodColor="#141a22" floodOpacity="0.38" />
      </filter>
      <filter id="ps-sh-s" x="-60%" y="-60%" width="220%" height="220%">
        <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#141a22" floodOpacity="0.32" />
      </filter>
      <filter id="ps-glow" x="-120%" y="-120%" width="340%" height="340%">
        <feGaussianBlur stdDeviation="3.2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** wire tab: brushed bar + screw head */
function Tab({ dir }: { dir: -1 | 1 }) {
  const x = dir * 30;
  const x2 = dir * 20;
  return (
    <g filter="url(#ps-sh-s)">
      <rect x={Math.min(x, x2)} y={-2.5} width={Math.abs(x - x2)} height={5} rx={1.5} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1.2" />
      <circle cx={dir * 25} cy={0} r={4.4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
      <line x1={dir * 25 - 2.6} y1={0} x2={dir * 25 + 2.6} y2={0} stroke={C.dark} strokeWidth="1.5" />
    </g>
  );
}

/** cross-slot screw head */
function Screw({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
      <line x1={x - r * 0.62} y1={y} x2={x + r * 0.62} y2={y} stroke={C.dark} strokeWidth="1.3" />
      <line x1={x} y1={y - r * 0.62} x2={x} y2={y + r * 0.62} stroke={C.dark} strokeWidth="1.3" />
      <path d={`M ${x - r * 0.5} ${y - r * 0.55} A ${r * 0.75} ${r * 0.75} 0 0 1 ${x + r * 0.35} ${y - r * 0.65}`} stroke={C.white} strokeWidth="1" fill="none" opacity="0.75" />
    </g>
  );
}

/** enclosure body with bevel + gloss + shadow */
function Box({
  w,
  h,
  fill = "url(#ps-body)",
  r = 4,
  y = 0,
  shadow = true,
}: {
  w: number;
  h: number;
  fill?: string;
  r?: number;
  y?: number;
  shadow?: boolean;
}) {
  return (
    <g filter={shadow ? "url(#ps-sh)" : undefined}>
      <rect x={-w / 2} y={y - h / 2} width={w} height={h} rx={r} fill={fill} stroke={C.dark} strokeWidth="1.6" />
      <path d={`M ${-w / 2 + 3} ${y - h / 2 + 3} L ${w / 2 - 3} ${y - h / 2 + 3}`} stroke={C.white} strokeWidth="1.6" opacity="0.75" />
      <path d={`M ${-w / 2 + 3} ${y + h / 2 - 3} L ${w / 2 - 3} ${y + h / 2 - 3}`} stroke={C.dark} strokeWidth="1.2" opacity="0.35" />
    </g>
  );
}

/** pilot-light lens: metal ring + glass dome */
function Lens({ grad, lit }: { grad: string; lit?: boolean }) {
  return (
    <g filter="url(#ps-sh-s)">
      <circle r={13.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.6" />
      <circle r={9.5} fill={grad} stroke={C.dark} strokeWidth="1.2" filter={lit ? "url(#ps-glow)" : undefined} />
      <ellipse cx={-2.6} cy={-3.4} rx={4.6} ry={3} fill={C.white} opacity={lit ? 0.75 : 0.5} />
      {lit && <circle r={4} fill={C.white} opacity="0.85" />}
    </g>
  );
}

function DINSnip() {
  return (
    <g>
      <path d="M -7 20 h 14 v 5 a 2 2 0 0 1 -2 2 h -10 a 2 2 0 0 1 -2 -2 z" fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
      <line x1={-4} y1={22} x2={4} y2={22} stroke={C.dark} strokeWidth="1" opacity="0.6" />
    </g>
  );
}

function HeatSink({ n = 5, w = 44, h = 54 }: { n?: number; w?: number; h?: number }) {
  const step = w / (n + 1);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={-w / 2 + step * (i + 1) - 1.4} y={-h / 2 + 4} width={2.8} height={h - 8} fill={C.darker} opacity="0.85" />
          <rect x={-w / 2 + step * (i + 1) + 1.4} y={-h / 2 + 4} width={1.2} height={h - 8} fill={C.white} opacity="0.25" />
        </g>
      ))}
    </g>
  );
}

/** small printed nameplate */
function Nameplate({ x, y, w, text, color = C.dark }: { x: number; y: number; w: number; text: string; color?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 5} width={w} height={10} rx={1.5} fill={C.white} stroke={C.dark} strokeWidth="0.9" />
      <text x={x} y={y + 3} fontSize="6.5" fontWeight="bold" textAnchor="middle" fill={color} fontFamily="monospace">
        {text}
      </text>
    </g>
  );
}

/** vent slots */
function Vents({ x, y, n = 3, w = 10 }: { x: number; y: number; n?: number; w?: number }) {
  return (
    <g stroke={C.dark} strokeWidth="1.2" opacity="0.45">
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={x} y1={y + i * 4} x2={x + w} y2={y + i * 4} />
      ))}
    </g>
  );
}

export interface Readout {
  text: string;
  /** normalized 0..1 deflection for analog faces */
  frac?: number;
}

export interface IoLights {
  ins: boolean[];
  outs: boolean[];
}

/** §11 gate symbol (inputs left, output right — terminals from pins.ts) */
function GateArt({ kind }: { kind: string }) {
  const bubble =
    kind === "nand-gate" || kind === "nor-gate" || kind === "not-gate" || kind === "schmitt";
  const inv = kind === "not-gate" || kind === "schmitt";
  const twoIn = ["and-gate", "or-gate", "xor-gate", "nand-gate", "nor-gate"].includes(kind);
  let path: string;
  if (inv) path = "M -13 -14 L 11 0 L -13 14 Z";
  else if (kind === "and-gate" || kind === "nand-gate")
    path = "M -14 -15 H 0 A 15 15 0 0 1 0 15 H -14 Z";
  else path = "M -14 -15 C -2 -15, 6 -12, 14 0 C 6 12, -2 15, -14 15 Q -6 0, -14 -15 Z";
  const edge = inv ? 11 : kind === "and-gate" || kind === "nand-gate" ? 15 : 14;
  const lead = "url(#ps-metal-h)";
  return (
    <g>
      <Tab dir={-1} />
      <Tab dir={1} />
      {twoIn ? (
        <>
          <line x1={-30} y1={-9} x2={-14} y2={-9} stroke={lead} strokeWidth="2.4" />
          <line x1={-30} y1={9} x2={-14} y2={9} stroke={lead} strokeWidth="2.4" />
        </>
      ) : (
        <line x1={-30} y1={0} x2={-13} y2={0} stroke={lead} strokeWidth="2.4" />
      )}
      <g filter="url(#ps-sh-s)">
        <path d={path} fill="#f4f6f8" stroke={C.dark} strokeWidth="1.8" strokeLinejoin="round" />
        {kind === "xor-gate" && (
          <path d="M -19 -13 Q -11 0 -19 13" fill="none" stroke={C.dark} strokeWidth="1.8" />
        )}
        {kind === "schmitt" && (
          <path d="M -6 -5 L -2 5 L 2 -5 L 6 5" fill="none" stroke={C.dark} strokeWidth="1.4" />
        )}
        {inv && (
          <path d="M -8 -8 L 4 0 L -8 8" fill="none" stroke={C.dark} strokeWidth="1.1" opacity="0.55" />
        )}
      </g>
      {bubble && (
        <circle cx={edge + 3.6} cy={0} r={3.4} fill="#f4f6f8" stroke={C.dark} strokeWidth="1.6" />
      )}
      <line
        x1={bubble ? edge + 7 : edge}
        y1={0}
        x2={30}
        y2={0}
        stroke={lead}
        strokeWidth="2.4"
      />
    </g>
  );
}

/** §11 DIP package: black body, notch, label — studs at pins.ts positions */
function DipArt({ label, pins }: { label: string; pins: { x: number; y: number }[] }) {
  const h = 40;
  const w = 30;
  return (
    <g>
      <Tab dir={-1} />
      <Tab dir={1} />
      {pins.map((p, i) => (
        <g key={i}>
          <line
            x1={p.x}
            y1={p.y}
            x2={p.x * 0.5}
            y2={p.y * 0.52}
            stroke="url(#ps-metal-h)"
            strokeWidth="2.4"
          />
          <circle cx={p.x} cy={p.y} r={3} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
        </g>
      ))}
      <g filter="url(#ps-sh)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={2.5} fill="#17191d" stroke={C.black} strokeWidth="1.6" />
        <circle cx={0} cy={-h / 2 + 0.5} r={4} fill="#2c313a" stroke={C.black} strokeWidth="1.2" />
        <path d={`M ${-w / 2 + 3} ${-h / 2 + 4} L ${w / 2 - 3} ${-h / 2 + 4}`} stroke={C.white} strokeWidth="1" opacity="0.25" />
        <text x={0} y={3} fontSize="8.5" textAnchor="middle" fill="#e8eaed" fontWeight="bold">
          {label}
        </text>
      </g>
    </g>
  );
}

/** all pin positions for a type from the shared pins.ts layout */
function pinsOfArt(type: string, n: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) out.push(pinLocal(type, i) ?? { x: i === 0 ? -30 : 30, y: 0 });
  return out;
}

export function DeviceArt({
  type,
  lit,
  readout,
  io,
  params,
  chans,
  text,
  spin,
}: {
  type: DeviceType;
  lit?: boolean;
  readout?: Readout;
  io?: IoLights;
  params?: Record<string, number>;
  chans?: boolean[];
  text?: [string, string];
  spin?: boolean;
}) {
  return (
    <g>
      <ArtDefs />
      <Body type={type} lit={lit} readout={readout} io={io} params={params} chans={chans} text={text} spin={spin} />
    </g>
  );
}

function Body({
  type,
  lit,
  readout,
  io,
  params,
  chans,
  text,
  spin,
}: {
  type: DeviceType;
  lit?: boolean;
  readout?: Readout;
  io?: IoLights;
  params?: Record<string, number>;
  chans?: boolean[];
  text?: [string, string];
  spin?: boolean;
}) {
  switch (type) {
    case "source":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconSource} x={-20} y={-21.5} width={40} height={43} />
          </g>
        </g>
      );
    case "ac-source":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-20} y={-24} width={40} height={48} rx={4} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.5" />
            <circle cy={-5} r={11} fill={C.white} stroke={C.dark} strokeWidth="1.3" />
            <path d="M -6.5 -5 Q -3 -12.5 0 -5 Q 3 3.5 6.5 -5" stroke={C.red} strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M -10 -14 A 13 13 0 0 1 2 -16" stroke={C.white} strokeWidth="1.6" fill="none" opacity="0.8" />
            <text x={0} y={14} fontSize="9" textAnchor="middle" fill={C.dark} fontWeight="bold">~</text>
            <Screw x={-13} y={18} r={2.8} />
            <Screw x={13} y={18} r={2.8} />
          </g>
        </g>
      );
    case "ground":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <Box w={34} h={30} />
            <line x1={0} y1={-10} x2={0} y2={-3} stroke={C.dark} strokeWidth="2.4" strokeLinecap="round" />
            <line x1={-11} y1={-3} x2={11} y2={-3} stroke={C.dark} strokeWidth="3.2" strokeLinecap="round" />
            <line x1={-7} y1={3} x2={7} y2={3} stroke={C.dark} strokeWidth="3.2" strokeLinecap="round" />
            <line x1={-3} y1={9} x2={3} y2={9} stroke={C.dark} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx={0} cy={-10} r={2.6} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            <path d="M -11 -4.5 L 11 -4.5" stroke={C.white} strokeWidth="1" opacity="0.35" />
          </g>
          <line x1={-30} y1={0} x2={-17} y2={0} stroke="url(#ps-metal-h)" strokeWidth="3.2" strokeLinecap="round" />
          <line x1={17} y1={0} x2={30} y2={0} stroke="url(#ps-metal-h)" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case "transformer-1p":
    case "transformer-3p": {
      const three = type === "transformer-3p";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-23} y={-23} width={19} height={46} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.6" />
            <rect x={4} y={-23} width={19} height={46} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.6" />
            <rect x={-23} y={-7.5} width={46} height={15} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
            {[-15, -9, 9, 15].map((x) => (
              <path key={x} d={`M ${x} -19 q 5.5 4.5 0 9 q -5.5 4.5 0 9`} stroke="url(#ps-copper)" strokeWidth="2.4" fill="none" />
            ))}
            {[-15, -9, 9, 15].map((x) => (
              <path key={`h${x}`} d={`M ${x} -19 q 5.5 4.5 0 9`} stroke={C.white} strokeWidth="0.8" fill="none" opacity="0.4" />
            ))}
            <Nameplate x={0} y={15} w={26} text={three ? "3φ TX" : "TX"} />
          </g>
        </g>
      );
    }
    case "battery":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-28} y={-16} width={56} height={32} rx={3.5} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.5" />
            <rect x={-19} y={-20.5} width={10} height={6} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1" />
            <rect x={9} y={-20.5} width={10} height={6} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1" />
            <rect x={-21} y={-10} width={42} height={8} rx={1.5} fill="#1c3d2a" stroke={C.black} strokeWidth="1" />
            <rect x={-20} y={-9} width={18} height={6} rx={1} fill={C.green} opacity="0.85" />
            <text x={-12} y={10} fontSize="12" fontWeight="bold" fill={C.green} textAnchor="middle">+</text>
            <text x={12} y={11.5} fontSize="14" fill={C.face} textAnchor="middle">−</text>
            <path d="M -27 -13 L 27 -13" stroke={C.white} strokeWidth="1.2" opacity="0.28" />
          </g>
        </g>
      );
    case "generator":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-27} y={-17} width={38} height={34} rx={3} fill="url(#ps-blue)" stroke={C.darker} strokeWidth="1.5" />
            <circle cx={14} cy={0} r={13} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.5" />
            <circle cx={14} cy={0} r={6.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            <path d="M 14 -10 L 14 10 M 5.5 -5.5 L 22.5 5.5 M 5.5 5.5 L 22.5 -5.5" stroke={C.dark} strokeWidth="1.4" />
            <rect x={-23} y={-13} width={15} height={8} rx={1.5} fill={C.face} stroke={C.dark} strokeWidth="1" />
            <text x={-15.5} y={-6.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">GEN</text>
            <Vents x={-24} y={0} n={4} w={9} />
          </g>
        </g>
      );

    case "three-phase-supply":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconThreePhase} x={-22} y={-23.7} width={44} height={47.4} />
          </g>
        </g>
      );
    case "button":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconButton} x={-15} y={-16.15} width={30} height={32.3} />
          </g>
        </g>
      );
    case "button-nc":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconButtonNc} x={-15} y={-16.15} width={30} height={32.3} />
          </g>
        </g>
      );
    case "estop":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconEstop} x={-17} y={-18.3} width={34} height={36.6} />
          </g>
        </g>
      );
    case "selector":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-15} y={-6} width={30} height={26} rx={3.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.6" />
          </g>
          <g transform="translate(0,-6)">
            <circle r={13.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.6" />
            <circle r={10.5} fill={C.face} stroke={C.dark} strokeWidth="1" />
            {[-50, 0, 50].map((a) => (
              <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 8} cy={-Math.cos((a * Math.PI) / 180) * 8} r={1.4} fill={C.dark} />
            ))}
            <rect x={-3.2} y={-11} width={6.4} height={15} rx={3} fill="url(#ps-dark)" transform="rotate(-32)" filter="url(#ps-sh-s)" />
            <ellipse cx={-1.5} cy={-7} rx={2} ry={3.5} fill={C.white} opacity="0.35" transform="rotate(-32)" />
            <circle r={3} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1" />
          </g>
          <DINSnip />
        </g>
      );
    case "switch-2way":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={27} h={36} />
          <rect x={-6} y={-14} width={12} height={18} rx={2.5} fill={C.darker} stroke={C.black} strokeWidth="1.1" />
          <rect x={-6} y={-14} width={12} height={7} rx={2.5} fill="url(#ps-dark)" />
          <rect x={-2.5} y={-12} width={5} height={11} rx={2} fill="url(#ps-metal-h)" />
          <Screw x={-7.5} y={13} r={3} />
          <Screw x={7.5} y={13} r={3} />
        </g>
      );
    case "keyswitch":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-14} y={-6} width={28} height={26} rx={3.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.6" />
          </g>
          <g transform="translate(0,-5)">
            <circle r={12.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.6" />
            <circle r={8} fill={C.darker} stroke={C.black} strokeWidth="1.2" />
            <rect x={-1.6} y={-9.5} width={3.2} height={11} rx={1.5} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="0.8" />
            <circle r={3.4} fill={C.black} />
            <rect x={-1} y={-8.5} width={2} height={6} fill={C.white} opacity="0.5" />
          </g>
          <DINSnip />
        </g>
      );

    case "lamp":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g transform="translate(0,-5)">
            <Lens grad="url(#ps-lensG)" lit={lit} />
          </g>
          <g filter="url(#ps-sh)">
            <rect x={-10} y={7} width={20} height={15} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -7 9.5 L 7 9.5" stroke={C.white} strokeWidth="1.3" opacity="0.75" />
            <rect x={-7} y={13} width={14} height={6.5} rx={1.5} fill={C.white} stroke={C.dark} strokeWidth="0.9" />
            <text x={0} y={18} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">24V</text>
          </g>
        </g>
      );
    case "lamp-amber":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g transform="translate(0,-5)">
            <Lens grad="url(#ps-lensA)" lit={lit} />
          </g>
          <g filter="url(#ps-sh)">
            <rect x={-10} y={7} width={20} height={15} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -7 9.5 L 7 9.5" stroke={C.white} strokeWidth="1.3" opacity="0.75" />
            <rect x={-7} y={13} width={14} height={6.5} rx={1.5} fill={C.white} stroke={C.dark} strokeWidth="0.9" />
            <text x={0} y={18} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">24V</text>
          </g>
        </g>
      );
    case "buzzer":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <circle r={14.5} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.6" />
            <circle r={14.5} fill="url(#ps-gloss)" opacity="0.5" />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
              return <circle key={i} cx={Math.cos(a) * 8} cy={Math.sin(a) * 8} r={2.2} fill={C.black} stroke={C.metal2} strokeWidth="0.7" />;
            })}
            <circle r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1" />
          </g>
          {lit && (
            <g stroke={C.amber} strokeWidth="1.8" fill="none" opacity="0.95">
              <path d="M 17 -7 q 6 7 0 14" />
              <path d="M 22 -11 q 9 11 0 22" opacity="0.6" />
            </g>
          )}
        </g>
      );
    case "beacon":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-4.5} y={4} width={9} height={15} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            <rect x={-13} y={17} width={26} height={7} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -10 19.5 L 10 19.5" stroke={C.white} strokeWidth="1.2" opacity="0.75" />
            <rect x={-9.5} y={-24} width={19} height={10.5} rx={4} fill="url(#ps-lensR)" stroke={C.dark} strokeWidth="1.3" filter={lit ? "url(#ps-glow)" : undefined} />
            <rect x={-9.5} y={-12.5} width={19} height={10.5} rx={4} fill="url(#ps-lensA)" stroke={C.dark} strokeWidth="1.3" />
            <rect x={-9.5} y={-1} width={19} height={8} rx={3} fill="url(#ps-lensG)" stroke={C.dark} strokeWidth="1.3" />
            <ellipse cx={-4} cy={-21} rx={3.5} ry={2} fill={C.white} opacity="0.6" />
          </g>
        </g>
      );

    case "contactor":
    case "contactor-rev": {
      const rev = type === "contactor-rev";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-21} y={-25} width={42} height={50} rx={4} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -18 -22 L 18 -22" stroke={C.white} strokeWidth="1.6" opacity="0.8" />
            {/* top terminal bank */}
            <rect x={-17} y={-23} width={34} height={13} rx={2} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.2" />
            {[-11.5, 0, 11.5].map((x) => (
              <Screw key={x} x={x} y={-16.5} r={3.4} />
            ))}
            {/* coil window */}
            <rect x={-12} y={-6} width={24} height={11} rx={2} fill={C.darker} stroke={C.black} strokeWidth="1.2" />
            <rect x={-12} y={-6} width={24} height={4.5} rx={2} fill="url(#ps-dark)" />
            <rect x={-9} y={-3} width={18} height={5.5} rx={1} fill={rev ? C.red : "#e8eef2"} stroke={C.dark} strokeWidth="0.9" />
            <text x={0} y={1.2} fontSize="5.5" fontWeight="bold" textAnchor="middle" fill={C.darker}>
              {rev ? "REV" : "KM"}
            </text>
            {/* bottom terminal bank */}
            <rect x={-17} y={9} width={34} height={13} rx={2} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.2" />
            {[-11.5, 0, 11.5].map((x) => (
              <Screw key={x} x={x} y={15.5} r={3.4} />
            ))}
            <Vents x={-19} y={-2} n={3} w={4} />
            <Vents x={15} y={-2} n={3} w={4} />
          </g>
          <DINSnip />
        </g>
      );
    }
    case "relay":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconRelay} x={-17} y={-18.3} width={34} height={36.6} />
          </g>
        </g>
      );
    case "aux-no":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={36} h={32} />
          <circle cx={-10} cy={5} r={2.8} fill={C.darker} />
          <circle cx={10} cy={5} r={2.8} fill={C.darker} />
          <line x1={-10} y1={5} x2={11} y2={-6} stroke="url(#ps-metal-h)" strokeWidth="3" strokeLinecap="round" />
          <line x1={-10} y1={5} x2={11} y2={-6} stroke={C.dark} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <Nameplate x={0} y={-9} w={20} text="NO" />
        </g>
      );
    case "aux-nc":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={36} h={32} />
          <circle cx={-10} cy={1} r={2.8} fill={C.darker} />
          <circle cx={10} cy={1} r={2.8} fill={C.darker} />
          <line x1={-10} y1={1} x2={10} y2={1} stroke="url(#ps-metal-h)" strokeWidth="3" strokeLinecap="round" />
          <line x1={-10} y1={1} x2={10} y2={1} stroke={C.dark} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <line x1={-10} y1={-8} x2={10} y2={-8} stroke={C.dark} strokeWidth="1.6" opacity="0.55" />
          <Nameplate x={0} y={-12} w={20} text="NC" />
        </g>
      );
    case "changeover":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={38} h={34} />
          <circle cx={-11} cy={6} r={2.8} fill={C.darker} />
          <circle cx={11} cy={-5} r={2.8} fill={C.darker} />
          <circle cx={11} cy={8} r={2.8} fill={C.darker} />
          <line x1={-11} y1={6} x2={10} y2={-4} stroke="url(#ps-metal-h)" strokeWidth="2.6" strokeLinecap="round" />
          <Nameplate x={0} y={-11} w={26} text="SPDT" />
        </g>
      );
    case "fuse":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-19} y={-8.5} width={38} height={17} rx={8.5} fill="#e9f1f5" stroke={C.dark} strokeWidth="1.5" />
            <rect x={-19} y={-8.5} width={8} height={17} rx={4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <rect x={11} y={-8.5} width={8} height={17} rx={4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <path d="M -11 0 h 6 l 2 -4 l 4 8 l 2 -4 h 6" stroke={C.red} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M -8 -6 L 14 -6" stroke={C.white} strokeWidth="1.6" opacity="0.8" />
          </g>
          <text x={0} y={17} fontSize="6.5" textAnchor="middle" fill={C.dark} fontWeight="bold">FUSE</text>
        </g>
      );
    case "breaker-1p":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-10} y={-23} width={20} height={46} rx={2.5} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.6" />
            <rect x={-10} y={-23} width={20} height={4} rx={2} fill={C.white} opacity="0.8" />
            {/* recessed toggle */}
            <rect x={-6} y={-17} width={12} height={16} rx={2.5} fill={C.darker} stroke={C.black} strokeWidth="1.2" />
            <rect x={-4} y={-14} width={8} height={9} rx={2} fill="url(#ps-red)" stroke={C.black} strokeWidth="1" />
            <path d="M -3 -13 L 3 -13" stroke={C.white} strokeWidth="1.2" opacity="0.6" />
            <Screw x={0} y={6} r={3.6} />
            <Nameplate x={0} y={17} w={15} text="C16" />
            <rect x={-10} y={-27} width={20} height={5} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
          </g>
          <DINSnip />
        </g>
      );
    case "breaker-3p":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-25} y={-23} width={50} height={46} rx={3} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -22 -20 L 22 -20" stroke={C.white} strokeWidth="1.5" opacity="0.8" />
            {[-16, 0, 16].map((x) => (
              <g key={x}>
                <rect x={x - 6.5} y={-15} width={13} height={14} rx={2.5} fill={C.darker} stroke={C.black} strokeWidth="1.1" />
                <rect x={x - 4.5} y={-12} width={9} height={8} rx={1.5} fill="url(#ps-red)" stroke={C.black} strokeWidth="0.9" />
                <Screw x={x} y={8} r={3.2} />
              </g>
            ))}
            <rect x={-25} y={-25} width={50} height={5} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            <Nameplate x={0} y={16.5} w={30} text="C63 · 3P" />
          </g>
          <DINSnip />
        </g>
      );
    case "mccb":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={46} h={46} fill="url(#ps-face)" />
          <rect x={-11} y={-19} width={22} height={17} rx={2.5} fill={C.darker} stroke={C.black} strokeWidth="1.2" />
          <rect x={-8} y={-16} width={16} height={10} rx={2} fill="url(#ps-red)" stroke={C.black} strokeWidth="1" />
          <path d="M -6 -14.5 L 6 -14.5" stroke={C.white} strokeWidth="1.2" opacity="0.6" />
          <g transform="translate(-12,9)">
            <circle r={6} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <line x1={0} y1={0} x2={0} y2={-4.5} stroke={C.redDark} strokeWidth="2" />
            <circle r={1.6} fill={C.darker} />
          </g>
          <text x={9} y={13} fontSize="8" fontWeight="bold" fill={C.dark}>In</text>
          <Screw x={17} y={17} r={3.4} />
          <Screw x={-17} y={17} r={3.4} />
          <Vents x={-21} y={-4} n={4} w={5} />
        </g>
      );
    case "overload":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconOverload} x={-21} y={-22.6} width={42} height={45.2} />
          </g>
        </g>
      );
    case "surge":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={21} h={46} fill="url(#ps-face)" />
          <rect x={-6.5} y={-16} width={13} height={20} rx={2.5} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.2" />
          <path d="M 1 -12 l -4.5 7 h 4.5 l -4.5 7" stroke={C.amber} strokeWidth="2" fill="none" strokeLinejoin="round" />
          <circle cx={0} cy={-19.5} r={2.2} fill={C.green} stroke={C.dark} strokeWidth="0.9" />
          <Nameplate x={0} y={15} w={17} text="SPD" />
          <DINSnip />
        </g>
      );
    case "rccb":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={46} h={46} fill="url(#ps-face)" />
          <rect x={-17} y={-15} width={19} height={17} rx={2.5} fill={C.darker} stroke={C.black} strokeWidth="1.2" />
          <rect x={-14} y={-12} width={13} height={10} rx={1.5} fill="url(#ps-green)" stroke={C.black} strokeWidth="0.9" />
          <path d="M -13 -10.5 L -2 -10.5" stroke={C.white} strokeWidth="1.1" opacity="0.6" />
          <g transform="translate(14,-6.5)">
            <rect x={-6.5} y={-8.5} width={13} height={17} rx={7} fill="url(#ps-amber)" stroke={C.dark} strokeWidth="1.3" />
            <ellipse cx={-2} cy={-4} rx={3} ry={4} fill={C.white} opacity="0.5" />
            <text x={0} y={3} fontSize="5.5" fontWeight="bold" textAnchor="middle" fill={C.darker}>T</text>
          </g>
          <Nameplate x={0} y={12} w={26} text="30mA" />
          <Screw x={-13} y={18} r={3.2} />
          <Screw x={13} y={18} r={3.2} />
          <DINSnip />
        </g>
      );

    case "resistor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-17} y={-7.5} width={34} height={15} rx={7.5} fill="#efe3cd" stroke={C.dark} strokeWidth="1.5" />
            <path d="M -13 -5 L 13 -5" stroke={C.white} strokeWidth="1.6" opacity="0.85" />
            {[["#b23434", -9.5], ["#c98a4b", -3.5], ["#3d4852", 3], ["#e8a33d", 9]].map(([col, x]) => (
              <rect key={x as number} x={x as number} y={-7.5} width={3.4} height={15} fill={col as string} opacity={0.95} />
            ))}
            <rect x={-20} y={-6} width={5} height={12} rx={2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            <rect x={15} y={-6} width={5} height={12} rx={2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
          </g>
        </g>
      );
    case "capacitor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-6} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.8" />
          <line x1={6} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.8" />
          <g filter="url(#ps-sh-s)">
            <rect x={-6.5} y={-17} width={6} height={34} rx={2} fill="url(#ps-blue)" stroke={C.dark} strokeWidth="1.3" />
            <rect x={0.5} y={-17} width={6} height={34} rx={2} fill="url(#ps-blue)" stroke={C.dark} strokeWidth="1.3" />
            <path d="M -5 -14 L -1 -14" stroke={C.white} strokeWidth="1.2" opacity="0.55" />
            <path d="M 1.5 -14 L 5.5 -14" stroke={C.white} strokeWidth="1.2" opacity="0.55" />
          </g>
          <text x={0} y={-21} fontSize="7.5" textAnchor="middle" fill={C.dark} fontWeight="bold">µF</text>
        </g>
      );
    case "diode":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-8} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <line x1={8} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <g filter="url(#ps-sh-s)">
            <rect x={-8} y={-7} width={16} height={14} rx={7} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.3" />
            <path d="M -7 -4 L 7 -4" stroke={C.white} strokeWidth="1.2" opacity="0.3" />
            <rect x={3.5} y={-6.4} width={3} height={12.8} rx={1.2} fill="#d8dce2" stroke={C.black} strokeWidth="0.8" />
          </g>
          <text x={-1} y={13} fontSize="6.5" textAnchor="middle" fill={C.dark} fontWeight="bold">D</text>
        </g>
      );
    case "zener":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-8} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <line x1={8} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <g filter="url(#ps-sh-s)">
            <rect x={-8} y={-7} width={16} height={14} rx={7} fill="#e07a2f" stroke={C.black} strokeWidth="1.3" />
            <path d="M -7 -4 L 7 -4" stroke={C.white} strokeWidth="1.2" opacity="0.4" />
            <rect x={3.5} y={-6.4} width={3} height={12.8} rx={1.2} fill={C.black} />
            <path d="M -4 -3 L -1 0 L -4 3 M -1 -3 L 2 0 L -1 3" stroke={C.black} strokeWidth="1.1" fill="none" />
          </g>
          <text x={0} y={13} fontSize="6" textAnchor="middle" fill={C.dark} fontWeight="bold">Z</text>
        </g>
      );
    case "cap-polar":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-16} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <line x1={16} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <g filter="url(#ps-sh-s)">
            <rect x={-16} y={-10} width={32} height={20} rx={3} fill="#1f3a5f" stroke={C.black} strokeWidth="1.4" />
            <path d="M -15 -7 L 15 -7" stroke={C.white} strokeWidth="1.2" opacity="0.35" />
            <rect x={7} y={-10} width={6} height={20} fill="#c9d2dc" opacity="0.9" />
            <text x={10} y={-1.5} fontSize="7" textAnchor="middle" fill={C.dark} fontWeight="bold">−</text>
            <text x={10} y={6} fontSize="7" textAnchor="middle" fill={C.dark} fontWeight="bold">−</text>
            <text x={-9} y={4} fontSize="10" textAnchor="middle" fill={C.white} fontWeight="bold">+</text>
          </g>
          <text x={-2} y={-13} fontSize="6.5" textAnchor="middle" fill={C.dark} fontWeight="bold">µF</text>
        </g>
      );
    case "battery-9v":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-16} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <line x1={16} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
          <g filter="url(#ps-sh)">
            <rect x={-16} y={-14} width={32} height={28} rx={3} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.5" />
            <rect x={-16} y={-6} width={32} height={12} fill="#274060" stroke={C.black} strokeWidth="1" />
            <circle cx={-5} cy={-17.5} r={4.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            <circle cx={5} cy={-17.5} r={4.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            <rect x={-7} y={-21} width={4} height={4} rx={1} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.8" />
            <text x={0} y={2} fontSize="8.5" textAnchor="middle" fill={C.white} fontWeight="bold">9V</text>
            <text x={-10} y={19} fontSize="8" textAnchor="middle" fill={C.green} fontWeight="bold">+</text>
            <text x={11} y={19.5} fontSize="10" textAnchor="middle" fill={C.face}>−</text>
          </g>
        </g>
      );
    case "battery-aa":
    case "battery-aaa":
    case "battery-1.5v": {
      const big = type === "battery-1.5v";
      const h = big ? 20 : type === "battery-aaa" ? 13 : 16;
      const tag = big ? "1.5 V" : type === "battery-aaa" ? "AAA" : "AA";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-24} y={-h / 2 - 4} width={6} height={8} rx={2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            <rect x={-19} y={-h / 2} width={38} height={h} rx={h / 2.4} fill="#2e7d4f" stroke={C.black} strokeWidth="1.4" />
            <rect x={13} y={-h / 2} width={6} height={h} rx={2} fill="#d8dce2" stroke={C.dark} strokeWidth="1" />
            <path d={`M -16 ${-h / 2 + 3} L 12 ${-h / 2 + 3}`} stroke={C.white} strokeWidth="1.3" opacity="0.35" />
            <text x={-3} y={3} fontSize={big ? 7.5 : 8.5} textAnchor="middle" fill={C.white} fontWeight="bold">{tag}</text>
            <text x={-21} y={-h / 2 - 6.5} fontSize="7.5" textAnchor="middle" fill={C.green} fontWeight="bold">+</text>
            <text x={21} y={4} fontSize="10" textAnchor="middle" fill={C.face}>−</text>
          </g>
        </g>
      );
    }
    case "coin-cell":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-15} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={15} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <ellipse cx={0} cy={0} rx={15} ry={9.5} fill="#9aa2ab" stroke={C.dark} strokeWidth="1.4" />
            <ellipse cx={0} cy={-1.5} rx={12} ry={7} fill="#c6ccd4" stroke={C.dark} strokeWidth="1" />
            <path d="M -11 -3.5 L 11 -3.5" stroke={C.white} strokeWidth="1.2" opacity="0.7" />
            <text x={0} y={6.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">CR2032</text>
            <text x={-19} y={-6} fontSize="7.5" textAnchor="middle" fill={C.green} fontWeight="bold">+</text>
          </g>
        </g>
      );
    case "potato":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-15} y2={2} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={15} y1={0} x2={23} y2={2} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh)">
            <path d="M -17 4 Q -19 -6 -8 -9 Q 2 -12 12 -7 Q 19 -3 16 6 Q 13 14 0 14 Q -14 14 -17 4 Z" fill="#c9a86a" stroke="#8a6d3f" strokeWidth="1.5" />
            <ellipse cx={-6} cy={2} rx={2.4} ry={1.6} fill="#b08e58" opacity="0.8" />
            <ellipse cx={7} cy={7} rx={2} ry={1.4} fill="#b08e58" opacity="0.8" />
            <rect x={-7} y={-24} width={4.4} height={20} rx={1.5} fill="#b87333" stroke="#7c4a1e" strokeWidth="1.1" />
            <rect x={3} y={-22} width={4.4} height={18} rx={1.5} fill="#9aa2ab" stroke={C.dark} strokeWidth="1.1" />
            <text x={-9} y={-25.5} fontSize="5.5" textAnchor="middle" fill="#7c4a1e" fontWeight="bold">Cu</text>
            <text x={11} y={-23.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">Zn</text>
          </g>
        </g>
      );
    case "lemon":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-16} y2={2} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={16} y1={0} x2={23} y2={2} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh)">
            <ellipse cx={0} cy={4} rx={18} ry={11} fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
            <path d="M -18 4 Q -21 4 -20 1" stroke="#a16207" strokeWidth="2" fill="none" />
            <path d="M 18 4 Q 21 4 20 1" stroke="#a16207" strokeWidth="2" fill="none" />
            <path d="M -12 -1 Q 0 -5 12 -1" stroke={C.white} strokeWidth="1.3" opacity="0.5" fill="none" />
            <rect x={-7} y={-22} width={4.4} height={20} rx={1.5} fill="#b87333" stroke="#7c4a1e" strokeWidth="1.1" />
            <rect x={3} y={-20} width={4.4} height={18} rx={1.5} fill="#9aa2ab" stroke={C.dark} strokeWidth="1.1" />
            <text x={-9} y={-23.5} fontSize="5.5" textAnchor="middle" fill="#7c4a1e" fontWeight="bold">Cu</text>
            <text x={11} y={-21.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">Zn</text>
          </g>
        </g>
      );
    case "slide-switch":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-17} y={-9} width={34} height={18} rx={3} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.5" />
            <rect x={-12} y={-3} width={24} height={6} rx={3} fill={C.darker} stroke={C.black} strokeWidth="1" />
            <rect x={-11} y={-5.5} width={11} height={11} rx={2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <text x={0} y={14.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">SLIDE</text>
          </g>
        </g>
      );
    case "ldr":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-9} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={9} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <circle cx={0} cy={0} r={11} fill="#3d3428" stroke={C.black} strokeWidth="1.4" />
            <path d="M -7 -5 L -4 -5 L -4 -1 L -7 -1 L -7 3 L -4 3 L -4 6 M 0 -6 L 3 -6 L 3 -2 L 0 -2 L 0 2 L 3 2 L 3 6 M 6 -5 L 7 -5" stroke="#d9b96a" strokeWidth="1.6" fill="none" />
            <path d="M -9 -6 Q 0 -10 9 -6" stroke={C.white} strokeWidth="1.1" fill="none" opacity="0.35" />
          </g>
          <text x={0} y={16} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">LDR</text>
        </g>
      );
    case "photodiode":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-8} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={8} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <rect x={-9} y={-7} width={18} height={14} rx={2} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.3" />
            <circle cx={0} cy={0} r={4.4} fill="#16324a" stroke="#5b7c95" strokeWidth="1.3" />
            <path d="M -3 -2 Q 0 -4 3 -2" stroke={C.white} strokeWidth="1" fill="none" opacity="0.7" />
            <rect x={5.5} y={-6.4} width={2.4} height={12.8} fill="#d8dce2" />
          </g>
        </g>
      );
    case "ambient-light":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-14} y={-8} width={28} height={16} rx={2.5} fill="#1e4d3a" stroke={C.black} strokeWidth="1.3" />
            <circle cx={0} cy={0} r={6.5} fill="#20242a" stroke={C.dark} strokeWidth="1.4" />
            <circle cx={0} cy={-1.5} r={3.4} fill="#3f6f8f" stroke={C.white} strokeWidth="0.8" opacity="0.9" />
            <rect x={-11} y={-5.5} width={4} height={3} rx={0.8} fill="url(#ps-metal)" />
            <rect x={7} y={2.5} width={4} height={3} rx={0.8} fill="url(#ps-metal)" />
            <text x={0} y={13.5} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">ALS</text>
          </g>
        </g>
      );
    case "flex-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-22} y={-5} width={44} height={10} rx={2} fill="#2a2f36" stroke={C.black} strokeWidth="1.3" />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M -18 ${-2.4 + i * 2.4} L 18 ${-2.4 + i * 2.4}`}
                stroke="#c9a227"
                strokeWidth="1.1"
                opacity={0.85 - i * 0.15}
              />
            ))}
            <rect x={-22} y={-5} width={5} height={10} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.8" />
            <rect x={17} y={-5} width={5} height={10} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.8" />
          </g>
          <text x={0} y={12} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">FLEX</text>
        </g>
      );
    case "force-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-13} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={13} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <circle cx={0} cy={0} r={13} fill="#e8e3da" stroke={C.dark} strokeWidth="1.4" />
            <circle cx={0} cy={0} r={8.5} fill="#d9d4cb" stroke={C.dark} strokeWidth="1.1" />
            <circle cx={0} cy={0} r={4.5} fill="#c4bfb6" stroke={C.dark} strokeWidth="1" />
            <path d="M -9 -6 Q 0 -11 9 -6" stroke={C.white} strokeWidth="1.2" fill="none" opacity="0.7" />
          </g>
          <text x={0} y={18} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">FSR</text>
        </g>
      );
    case "ir-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-15} y={-10} width={30} height={20} rx={2.5} fill="#1b1e23" stroke={C.black} strokeWidth="1.4" />
            <circle cx={-4} cy={-1} r={6.5} fill="#101317" stroke="#3a3f47" strokeWidth="1.4" />
            <circle cx={-4} cy={-1} r={3} fill="#2b1a3d" stroke="#6b4a8f" strokeWidth="1" />
            <circle cx={7.5} cy={-3} r={2.4} fill={C.red} stroke={C.black} strokeWidth="0.9" />
            <circle cx={7.5} cy={4} r={2.4} fill="#2a2f36" stroke={C.dark} strokeWidth="0.9" />
            <text x={0} y={16.5} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">IR</text>
          </g>
        </g>
      );
    case "ultrasonic":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-22} y={-12} width={44} height={24} rx={2.5} fill="#1a5f7a" stroke={C.black} strokeWidth="1.4" />
            <circle cx={-9} cy={0} r={7.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
            <circle cx={9} cy={0} r={7.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
            {[0, 1].map((i) => (
              <circle key={i} cx={i ? 9 : -9} cy={0} r={3.6} fill="#7d838c" stroke={C.dark} strokeWidth="0.9" />
            ))}
            <path d="M -13 -8 L -5 -8 M 5 -8 L 13 -8" stroke={C.white} strokeWidth="1" opacity="0.5" />
            <text x={0} y={18.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">HC-SR04</text>
          </g>
        </g>
      );
    case "pir":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-16} y={2} width={32} height={12} rx={2.5} fill="#e8e6e1" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -12 2 A 12 12 0 0 1 12 2 Z" fill="#f4f2ee" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -8 -3 Q 0 -9 8 -3" stroke={C.white} strokeWidth="1.4" fill="none" />
            <path d="M -5 -6 Q 0 -10 5 -6" stroke={C.white} strokeWidth="1.1" fill="none" opacity="0.8" />
            <rect x={-12} y={10} width={5} height={3} rx={1} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
            <rect x={7} y={10} width={5} height={3} rx={1} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
            <text x={0} y={21} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">PIR</text>
          </g>
        </g>
      );
    case "tilt-switch":
    case "tilt-switch-2": {
      const nc = type === "tilt-switch-2";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-13} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={13} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <rect x={-14} y={-7} width={28} height={14} rx={7} fill="#dfe6ec" stroke={C.dark} strokeWidth="1.4" opacity="0.95" />
            <circle cx={nc ? -6 : 6} cy={1.5} r={3.6} fill="#5b6470" stroke={C.dark} strokeWidth="1.1" />
            <path d="M -11 -3.5 L 11 -3.5" stroke={C.white} strokeWidth="1.2" opacity="0.8" />
            <rect x={-13.5} y={-4} width={3} height={8} rx={1.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.8" />
          </g>
          <text x={0} y={14} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">{nc ? "NC" : "NO"}</text>
        </g>
      );
    }
    case "tmp36":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-7} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <line x1={7} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.4" />
          <g filter="url(#ps-sh-s)">
            <path d="M -8 -8 L 4 -8 A 8 8 0 0 1 4 8 L -8 8 Z" fill="#23262b" stroke={C.black} strokeWidth="1.4" transform="rotate(90)" />
            <rect x={-7} y={-9} width={14} height={18} rx={2} fill="#23262b" stroke={C.black} strokeWidth="1.4" />
            <path d="M -7 -2 L 7 -2" stroke={C.white} strokeWidth="1.1" opacity="0.4" />
            <text x={0} y={3.5} fontSize="4.6" textAnchor="middle" fill="#cfd4da" fontWeight="bold">TMP36</text>
          </g>
          <text x={0} y={15} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">°C</text>
        </g>
      );
    case "gas-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <circle cx={0} cy={0} r={13} fill="#b9bec6" stroke={C.dark} strokeWidth="1.5" />
            <circle cx={0} cy={0} r={9.5} fill="#8b929b" stroke={C.dark} strokeWidth="1.2" />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M -8 ${-5 + i * 5} L 8 ${-5 + i * 5}`} stroke="#5f666e" strokeWidth="1" />
            ))}
            {[0, 1, 2].map((i) => (
              <path key={`v${i}`} d={`M ${-5 + i * 5} -8 L ${-5 + i * 5} 8`} stroke="#5f666e" strokeWidth="1" />
            ))}
            <path d="M -8 -7 Q 0 -12 8 -7" stroke={C.white} strokeWidth="1.3" fill="none" opacity="0.6" />
            <text x={0} y={19.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">MQ</text>
          </g>
        </g>
      );
    case "keypad-4x4":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-24} y={-24} width={48} height={48} rx={3} fill="#23262b" stroke={C.black} strokeWidth="1.6" />
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}${c}`}
                  x={-19 + c * 10}
                  y={-19 + r * 10}
                  width={8}
                  height={8}
                  rx={1.5}
                  fill={r === 0 && c === 0 ? "#cfd4da" : "url(#ps-body)"}
                  stroke={C.dark}
                  strokeWidth="1"
                />
              )),
            )}
            <text x={0} y={21.5} fontSize="5" textAnchor="middle" fill="#9aa2ab" fontWeight="bold">4×4</text>
          </g>
          {/* extra terminals — matches terminalPos: top row y=−31, bottom row y=+31 */}
          {[-18, 0, 18].map((x) => (
            <g key={`k${x}`}>
              <rect x={x - 2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={-30} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <rect x={x - 2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={30} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );
    case "dip-switch":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-19} y={-10} width={38} height={20} rx={2.5} fill="#2b2f36" stroke={C.black} strokeWidth="1.5" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={-14 + i * 11} y={-5} width={8} height={10} rx={1.5} fill={C.darker} stroke={C.black} strokeWidth="0.9" />
                <rect x={-13 + i * 11} y={-3.5} width={6} height={5} rx={1} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.9" />
                <text x={-10 + i * 11} y={13.5} fontSize="4.6" textAnchor="middle" fill="#cfd4da" fontWeight="bold">{i + 1}</text>
              </g>
            ))}
          </g>
          {/* extra poles — terminalPos top/bottom rows */}
          {[-18, 18].map((x) => (
            <g key={`d${x}`}>
              <rect x={x - 2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={-30} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <rect x={x - 2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={30} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );
    case "led": {
      const colors = ["#ff3b30", "#22c55e", "#ffd60a", "#3b82f6", "#f5f5f5", "#ff9500"];
      const c = colors[Math.min(5, Math.max(0, Math.round(params?.color ?? 0)))];
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={4} x2={-5} y2={10} stroke="url(#ps-metal-h)" strokeWidth="2.2" />
          <line x1={23} y1={4} x2={5} y2={10} stroke="url(#ps-metal-h)" strokeWidth="2.2" />
          {lit && <circle cx={0} cy={-4} r={13} fill={c} opacity={0.35} filter="url(#ps-glow)" />}
          <g filter="url(#ps-sh-s)">
            <path
              d="M -8 4 A 8 8 0 0 1 8 4 L 8 8 L -8 8 Z"
              fill={c}
              opacity={lit ? 1 : 0.7}
              stroke={C.dark}
              strokeWidth="1.4"
            />
            <path d="M -5 -3 Q 0 -7 5 -3" stroke={C.white} strokeWidth="1.3" fill="none" opacity="0.75" />
            <rect x={-8} y={7} width={16} height={3} fill="#b9bec6" stroke={C.dark} strokeWidth="1" />
          </g>
          <text x={0} y={16} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">LED</text>
        </g>
      );
    }
    case "rgb-led": {
      const cols = ["#ff3b30", "#22c55e", "#3b82f6"];
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          {[[-6, 2], [0, -4], [6, 2]].map(([lx, ly], i) => (
            <line
              key={`l${i}`}
              x1={lx * 2.6}
              y1={ly * 1.4 + 8}
              x2={lx * 3.4}
              y2={12}
              stroke="url(#ps-metal-h)"
              strokeWidth="1.8"
            />
          ))}
          <g filter="url(#ps-sh-s)">
            <path d="M -9 5 A 9 9 0 0 1 9 5 L 9 9 L -9 9 Z" fill="#20242a" stroke={C.dark} strokeWidth="1.4" />
            {cols.map((c, i) => (
              <circle
                key={c}
                cx={[-4.5, 0, 4.5][i]}
                cy={[1.5, -2.5, 1.5][i]}
                r={3.1}
                fill={c}
                opacity={chans?.[i] ? 1 : 0.28}
                stroke={C.dark}
                strokeWidth="0.8"
              />
            ))}
            <path d="M -6 -4 Q 0 -8 6 -4" stroke={C.white} strokeWidth="1.2" fill="none" opacity="0.6" />
          </g>
          <rect x={-2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
          <rect x={-2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
          <text x={0} y={18} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">RGB</text>
        </g>
      );
    }
    case "bulb":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={6} x2={-6} y2={12} stroke="url(#ps-metal-h)" strokeWidth="2.2" />
          <line x1={23} y1={6} x2={6} y2={12} stroke="url(#ps-metal-h)" strokeWidth="2.2" />
          {lit && <circle cx={0} cy={-6} r={16} fill="#ffd48a" opacity={0.4} filter="url(#ps-glow)" />}
          <g filter="url(#ps-sh-s)">
            <circle cx={0} cy={-6} r={11} fill={lit ? "#ffe6b8" : "#cfd8e3"} opacity={0.92} stroke={C.dark} strokeWidth="1.4" />
            <path
              d="M -3 -6 L -1.5 -1 L 0 -6 L 1.5 -1 L 3 -6"
              stroke={lit ? "#ff8c1a" : "#8b929b"}
              strokeWidth="1.3"
              fill="none"
            />
            <rect x={-5} y={4} width={10} height={9} rx={1.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M -5 ${6 + i * 2.6} L 5 ${6 + i * 2.6}`} stroke={C.dark} strokeWidth="0.9" />
            ))}
          </g>
          <text x={0} y={21} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">24V</text>
        </g>
      );
    case "neopixel":
    case "neopixel-strip": {
      const strip = type === "neopixel-strip";
      const hue = Math.round(params?.hue ?? 0);
      const col = `hsl(${hue} 80% 55%)`;
      const n = strip ? 8 : 1;
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect
              x={strip ? -30 : -14}
              y={-7}
              width={strip ? 60 : 28}
              height={14}
              rx={2}
              fill="#171a1f"
              stroke={C.black}
              strokeWidth="1.4"
            />
            {Array.from({ length: n }, (_, i) => (
              <g key={i}>
                <rect
                  x={(strip ? -26 + i * 7 : -5) }
                  y={-4}
                  width={strip ? 5.4 : 10}
                  height={8}
                  rx={1}
                  fill={lit ? col : "#3a3f46"}
                  stroke={C.dark}
                  strokeWidth="0.8"
                />
                {lit && (
                  <rect
                    x={(strip ? -26 + i * 7 : -5)}
                    y={-4}
                    width={strip ? 5.4 : 10}
                    height={8}
                    rx={1}
                    fill={col}
                    opacity={0.5}
                    filter="url(#ps-glow)"
                  />
                )}
              </g>
            ))}
            <rect x={strip ? -30 : -14} y={-7} width={4} height={14} rx={1} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.8" />
          </g>
          <rect x={-2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
          <rect x={-2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
          <text x={0} y={14} fontSize="5" textAnchor="middle" fill={C.dark} fontWeight="bold">
            {strip ? "8×WS2812" : "WS2812"}
          </text>
        </g>
      );
    }
    case "servo": {
      const ang = Math.max(0, Math.min(180, params?.angle ?? 90));
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-14} y={-14} width={28} height={30} rx={2.5} fill="#1f2d5a" stroke={C.black} strokeWidth="1.5" />
            <rect x={-10} y={-10} width={20} height={9} rx={1.5} fill="#16213f" stroke={C.dark} strokeWidth="1" />
            <circle cx={0} cy={-16} r={4.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <g transform={`rotate(${ang - 90} 0 -16)`}>
              <rect x={-1.6} y={-30} width={3.2} height={15} rx={1.6} fill="#d8dce2" stroke={C.dark} strokeWidth="1" />
              <circle cx={0} cy={-30} r={2.2} fill="#9aa2ab" stroke={C.dark} strokeWidth="0.9" />
            </g>
            <circle cx={9} cy={12} r={2} fill={lit ? "#22c55e" : "#3a3f46"} stroke={C.dark} strokeWidth="0.8" />
            <text x={-6} y={13} fontSize="5.5" fill="#9fb4e8" fontFamily="monospace" fontWeight="bold">
              {ang}°
            </text>
          </g>
          <rect x={-2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
        </g>
      );
    }
    case "gearmotor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-24} y={-11} width={24} height={22} rx={3} fill="url(#ps-blue)" stroke={C.darker} strokeWidth="1.6" />
            <path d="M -24 -5 L -24 5" stroke={C.white} strokeWidth="1.4" opacity="0.4" />
            <rect x={-1} y={-9} width={17} height={18} rx={2} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.4" />
            <circle cx={18} cy={0} r={4.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
            <rect x={20} y={-1.6} width={8} height={3.2} rx={1.4} fill="#c6ccd4" stroke={C.dark} strokeWidth="1" />
            <text x={7} y={15.5} fontSize="5" textAnchor="middle" fill="#cfd4da" fontWeight="bold">
              {Math.round(params?.ratio ?? 30)}:1
            </text>
          </g>
        </g>
      );
    case "motor-encoder":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-8} y={-11} width={26} height={22} rx={3} fill="url(#ps-blue)" stroke={C.darker} strokeWidth="1.6" />
            <path d="M -8 -5 L -8 5" stroke={C.white} strokeWidth="1.4" opacity="0.4" />
            <rect x={-24} y={-9} width={16} height={18} rx={2.5} fill="#2b2f36" stroke={C.black} strokeWidth="1.4" />
            <circle cx={-16} cy={0} r={5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
            {spin && (
              <g stroke={C.amber} strokeWidth="1.4" fill="none">
                <path d="M -24 -6 L -20 -6 L -20 -3 L -16 -3" opacity="0.95" />
                <path d="M -24 0 L -20 0 L -20 3 L -16 3" opacity="0.55" />
              </g>
            )}
            <circle cx={-21} cy={6.5} r={1.7} fill={spin ? "#22c55e" : "#3a3f46"} stroke={C.dark} strokeWidth="0.7" />
            <circle cx={-16} cy={6.5} r={1.7} fill={spin ? "#ffd60a" : "#3a3f46"} stroke={C.dark} strokeWidth="0.7" />
            <rect x={18} y={-1.6} width={8} height={3.2} rx={1.4} fill="#c6ccd4" stroke={C.dark} strokeWidth="1" />
          </g>
          <text x={-16} y={15} fontSize="4.6" textAnchor="middle" fill={C.dark} fontWeight="bold">ENC</text>
          <rect x={-2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
          <rect x={-2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
        </g>
      );
    case "ir-remote":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-12} y={-24} width={24} height={44} rx={5} fill="#1b1e23" stroke={C.black} strokeWidth="1.5" />
            <circle cx={0} cy={-17} r={5} fill={lit ? "#6b21a8" : "#2b2f36"} stroke={C.dark} strokeWidth="1.2" />
            {lit && (
              <g stroke="#c084fc" strokeWidth="1.4" fill="none" opacity="0.9">
                <path d="M -7 -22 q 7 -6 14 0" />
                <path d="M -9 -26 q 9 -8 18 0" opacity="0.6" />
              </g>
            )}
            <rect x={-7} y={-8} width={14} height={9} rx={2} fill={lit ? "#22c55e" : "#3a3f46"} stroke={C.dark} strokeWidth="1.1" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={-4 + i * 4} cy={7} r={1.8} fill="#4b5563" stroke={C.dark} strokeWidth="0.7" />
            ))}
            {[0, 1].map((i) => (
              <circle key={`b${i}`} cx={-4 + i * 8} cy={14} r={2.6} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1" />
            ))}
            <text x={0} y={21.5} fontSize="4.6" textAnchor="middle" fill="#9aa2ab" fontWeight="bold">IR TX</text>
          </g>
        </g>
      );
    case "seg7": {
      // segment layout:0a,1b,2c,3d,4e,5f,6g,7dp — lit per PWL channel
      const seg = (i: number) => (chans?.[i] ? "#ff4d4f" : "#3a1a1c");
      const glow = (i: number) => (chans?.[i] ? "#ff4d4f" : "transparent");
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-14} y={-19} width={28} height={38} rx={2.5} fill="#17191d" stroke={C.black} strokeWidth="1.6" />
            {/* a b c d e f g + dp */}
            <rect x={-7} y={-15} width={14} height={3.4} rx={1.4} fill={seg(0)} />
            <rect x={4.6} y={-13} width={3.4} height={12} rx={1.4} fill={seg(1)} />
            <rect x={4.6} y={3} width={3.4} height={12} rx={1.4} fill={seg(2)} />
            <rect x={-7} y={12.6} width={14} height={3.4} rx={1.4} fill={seg(3)} />
            <rect x={-8} y={3} width={3.4} height={12} rx={1.4} fill={seg(4)} />
            <rect x={-8} y={-13} width={3.4} height={12} rx={1.4} fill={seg(5)} />
            <rect x={-7} y={-1.7} width={14} height={3.4} rx={1.4} fill={seg(6)} />
            <circle cx={9.5} cy={13.5} r={2} fill={seg(7)} />
            {chans?.some((c, i) => i < 8 && c) && (
              <rect x={-14} y={-19} width={28} height={38} rx={2.5} fill={glow(0)} opacity={0.14} filter="url(#ps-glow)" />
            )}
          </g>
          {/* terminal pins at terminalPos spots: sides + top4 + bottom4 */}
          {[-18, -6, 6, 18].map((x) => (
            <g key={`t${x}`}>
              <rect x={x - 2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={-30} r={3} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            </g>
          ))}
          {[-18, -6, 6, 18].map((x) => (
            <g key={`b${x}`}>
              <rect x={x - 2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={30} r={3} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
            </g>
          ))}
          <text x={0} y={26.5} fontSize="4.6" textAnchor="middle" fill="#9aa2ab" fontWeight="bold">CC</text>
        </g>
      );
    }
    case "lcd16x2": {
      const l1 = text?.[0] ?? "HD44780";
      const l2 = text?.[1] ?? "16×2 LCD";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-32} y={-20} width={64} height={40} rx={2.5} fill="#1e4d3a" stroke={C.black} strokeWidth="1.6" />
            <rect
              x={-26}
              y={-14}
              width={52}
              height={24}
              rx={2}
              fill={lit ? "#9ef01a" : "#2c4a24"}
              stroke={C.black}
              strokeWidth="1.3"
            />
            <rect x={-26} y={-14} width={52} height={7} rx={2} fill={C.white} opacity={0.12} />
            <text
              x={0}
              y={-4}
              fontSize="7"
              textAnchor="middle"
              fill={lit ? "#0b3d0b" : "#4a6b3f"}
              fontFamily="monospace"
              fontWeight="bold"
            >
              {l1.slice(0, 16)}
            </text>
            <text
              x={0}
              y={6}
              fontSize="7"
              textAnchor="middle"
              fill={lit ? "#0b3d0b" : "#4a6b3f"}
              fontFamily="monospace"
              fontWeight="bold"
            >
              {l2.slice(0, 16)}
            </text>
            <rect x={-30} y={14} width={60} height={4} rx={1.5} fill="#12301f" stroke={C.dark} strokeWidth="0.8" />
            <text x={0} y={17} fontSize="4.4" textAnchor="middle" fill="#7dd3a0" fontFamily="monospace">
              {lit ? " backlight on" : ""}
            </text>
          </g>
          {/*16 pins: sides + top7 + bottom7 (terminalPos) */}
          {[-18, -12, -6, 0, 6, 12, 18].map((x) => (
            <g key={`p${x}`}>
              <rect x={x - 1.7} y={-31} width={3.4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <rect x={x - 1.7} y={24} width={3.4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
            </g>
          ))}
        </g>
      );
    }
    case "breadboard-full":
    case "breadboard-half":
    case "breadboard-mini": {
      const rows = type === "breadboard-full" ? 30 : 15;
      const rails = type !== "breadboard-mini";
      const pitch = 5.5;
      const xAt = (r: number) => (r - (rows - 1) / 2) * pitch;
      const half = ((rows - 1) * pitch) / 2 + 7;
      const boardH = rails ? 44 : 30;
      const hole = (x: number, y: number, k: string) => (
        <circle key={k} cx={x} cy={y} r={1.7} fill="#3f454d" stroke="#a8a193" strokeWidth="0.6" />
      );
      return (
        <g>
          <g filter="url(#ps-sh)">
            <rect
              x={-half}
              y={-boardH}
              width={half * 2}
              height={boardH * 2}
              rx={3}
              fill="#f2efe6"
              stroke="#b9b2a3"
              strokeWidth="1.6"
            />
            {/* centre channel — splits the a–e / f–j banks */}
            <rect
              x={-half + 4}
              y={-2.4}
              width={half * 2 - 8}
              height={4.8}
              fill="#ddd8cb"
              stroke="#c5bfae"
              strokeWidth="0.8"
            />
            {/* signal holes:5-hole strips across each row */}
            {Array.from({ length: rows }, (_, r) => (
              <g key={`r${r}`}>
                {[0, 1, 2, 3, 4].map((c) => hole(xAt(r), -24.5 + c * pitch, `t${r}${c}`))}
                {[0, 1, 2, 3, 4].map((c) => hole(xAt(r), 2.5 + c * pitch, `b${r}${c}`))}
              </g>
            ))}
            {/* row numbers under the bottom bank */}
            {Array.from({ length: rows }, (_, r) => (
              <text
                key={`n${r}`}
                x={xAt(r)}
                y={29.6}
                fontSize="2.7"
                textAnchor="middle"
                fill="#7a7466"
                fontFamily="monospace"
              >
                {r + 1}
              </text>
            ))}
            {/* column letters at the left edge */}
            {["a", "b", "c", "d", "e"].map((L, i) => (
              <text
                key={L}
                x={-half + 2.4}
                y={-23.4 + i * pitch + 1}
                fontSize="2.6"
                textAnchor="middle"
                fill="#7a7466"
                fontFamily="monospace"
              >
                {L}
              </text>
            ))}
            {["f", "g", "h", "i", "j"].map((L, i) => (
              <text
                key={L}
                x={-half + 2.4}
                y={3.6 + i * pitch + 1}
                fontSize="2.6"
                textAnchor="middle"
                fill="#7a7466"
                fontFamily="monospace"
              >
                {L}
              </text>
            ))}
            {rails && (
              <g>
                {/* power rails: red + (top inner / bottom outer), blue − */}
                <line x1={-half + 3} y1={-33} x2={half - 3} y2={-33} stroke="#d84b4b" strokeWidth="2" opacity="0.9" />
                <line x1={-half + 3} y1={-38.5} x2={half - 3} y2={-38.5} stroke="#4b6fd8" strokeWidth="2" opacity="0.9" />
                <line x1={-half + 3} y1={38.5} x2={half - 3} y2={38.5} stroke="#d84b4b" strokeWidth="2" opacity="0.9" />
                <line x1={-half + 3} y1={33} x2={half - 3} y2={33} stroke="#4b6fd8" strokeWidth="2" opacity="0.9" />
                {Array.from({ length: rows }, (_, r) => (
                  <g key={`rr${r}`}>
                    {hole(xAt(r), -33, `p${r}`)}
                    {hole(xAt(r), -38.5, `m${r}`)}
                    {hole(xAt(r), 38.5, `q${r}`)}
                    {hole(xAt(r), 33, `s${r}`)}
                  </g>
                ))}
                {/* rail key brackets (also the wire-tab contract marks) */}
                <rect x={-30} y={-42.5} width={7} height={2.6} rx={1.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
                <rect x={20} y={-42.5} width={10} height={2.6} rx={1.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
                <text x={-half + 6} y={-30.6} fontSize="3.4" fill="#d84b4b" fontWeight="bold">+</text>
                <text x={-half + 6} y={-41} fontSize="3.4" fill="#4b6fd8" fontWeight="bold">−</text>
              </g>
            )}
            {!rails && (
              <g>
                <rect x={-30} y={-boardH + 1.5} width={7} height={2.4} rx={1.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
                <rect x={20} y={-boardH + 1.5} width={10} height={2.4} rx={1.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="0.7" />
              </g>
            )}
          </g>
          <text
            x={half - 4}
            y={-boardH + 4.6}
            fontSize="3.4"
            textAnchor="end"
            fill="#8a8478"
            fontFamily="monospace"
          >
            {rows === 30 ? "830-pt" : rails ? "400-pt" : "170-pt"}
          </text>
        </g>
      );
    }
    case "inductor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <line x1={-23} y1={0} x2={-15} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.8" />
          <line x1={15} y1={0} x2={23} y2={0} stroke="url(#ps-metal-h)" strokeWidth="2.8" />
          <rect x={-16} y={5} width={32} height={8} rx={1.5} fill="url(#ps-dark)" stroke={C.dark} strokeWidth="1.2" />
          <path d="M -15 0 a 5 5 0 0 1 10 0 a 5 5 0 0 1 10 0 a 5 5 0 0 1 10 0" stroke="url(#ps-copper)" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M -15 -1 a 5 5 0 0 1 10 0" stroke={C.white} strokeWidth="1" fill="none" opacity="0.45" />
        </g>
      );
    case "potentiometer":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-17} y={-5} width={34} height={21} rx={3} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.5" />
            <path d="M -14 -2 L 14 -2" stroke={C.white} strokeWidth="1.4" opacity="0.7" />
            <line x1={-13} y1={6} x2={13} y2={6} stroke={C.dark} strokeWidth="1.2" opacity="0.5" />
          </g>
          <g transform="translate(0,-12)">
            <circle r={12} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.6" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI * 2) / 12;
              return <line key={i} x1={Math.cos(a) * 9.5} y1={Math.sin(a) * 9.5} x2={Math.cos(a) * 11.5} y2={Math.sin(a) * 11.5} stroke={C.dark} strokeWidth="1.1" opacity="0.65" />;
            })}
            <circle r={7} fill={C.face} stroke={C.dark} strokeWidth="1.1" />
            <line x1={0} y1={-1} x2={5.5} y2={-7} stroke={C.red} strokeWidth="2.4" strokeLinecap="round" />
            <circle r={1.8} fill={C.darker} />
          </g>
        </g>
      );
    case "thermistor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <path d="M -21 0 h 8 l 3.5 -9 l 6.5 18 l 6.5 -18 l 3.5 9 h 8" stroke={C.dark} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(0,-15)" filter="url(#ps-sh-s)">
            <circle r={6} fill="url(#ps-lensR)" stroke={C.dark} strokeWidth="1.3" />
            <ellipse cx={-1.8} cy={-2} rx={2.4} ry={1.6} fill={C.white} opacity="0.65" />
          </g>
          <Nameplate x={0} y={16} w={22} text="NTC" />
        </g>
      );

    case "motor":
    case "motor-1ph":
    case "motor-dc": {
      const dc = type === "motor-dc";
      const one = type === "motor-1ph";
      const shell = dc ? "url(#ps-dark)" : "url(#ps-blue)";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          {/* terminal box */}
          <g filter="url(#ps-sh-s)">
            <rect x={-15} y={-31} width={17} height={13} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.5" />
            <path d="M -12.5 -29 L -1 -29" stroke={C.white} strokeWidth="1.3" opacity="0.8" />
            <Screw x={-11} y={-25} r={2.6} />
            <Screw x={-3} y={-25} r={2.6} />
            {one && (
              <g>
                <rect x={-6} y={-40} width={12} height={10} rx={5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
                <path d="M -4 -37 L 4 -37" stroke={C.white} strokeWidth="1.1" opacity="0.7" />
              </g>
            )}
          </g>
          {/* body */}
          <g filter="url(#ps-sh)">
            <path d="M -21 -14 a 21 21 0 0 1 42 0 v 17 h -42 z" fill={shell} stroke={C.darker} strokeWidth="1.7" />
            <path d="M -21 -14 a 21 21 0 0 1 42 0" fill="none" stroke={C.white} strokeWidth="1.8" opacity="0.4" />
            {[0, 1, 2, 3, 4].map((i) => {
              const x = -14 + i * 7;
              return (
                <g key={i}>
                  <line x1={x} y1={-11} x2={x} y2={1} stroke={C.darker} strokeWidth="1.6" opacity="0.75" />
                  <line x1={x + 1.6} y1={-11} x2={x + 1.6} y2={1} stroke={C.white} strokeWidth="0.8" opacity="0.3" />
                </g>
              );
            })}
            <rect x={-25} y={3} width={50} height={7} rx={2} fill={shell} stroke={C.darker} strokeWidth="1.5" />
            <path d="M -23 4.5 L 23 4.5" stroke={C.white} strokeWidth="1.1" opacity="0.35" />
          </g>
          {/* feet */}
          <rect x={-23} y={10} width={10} height={8} fill="url(#ps-dark)" stroke={C.darker} strokeWidth="1.3" />
          <rect x={13} y={10} width={10} height={8} fill="url(#ps-dark)" stroke={C.darker} strokeWidth="1.3" />
          {/* shaft + fan cover */}
          <rect x={21} y={-7} width={11} height={5} rx={2.5} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1.2" />
          <path d="M 21 -6.2 L 31 -6.2" stroke={C.white} strokeWidth="1" opacity="0.8" />
          <circle cx={-27} cy={-3} r={9} fill="url(#ps-body)" stroke={C.darker} strokeWidth="1.5" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-33} y1={-7 + i * 2.7} x2={-21} y2={-7 + i * 2.7} stroke={C.dark} strokeWidth="1.1" opacity="0.55" />
          ))}
          {/* label */}
          <rect x={-9} y={-13} width={19} height={9} rx={1.5} fill={C.white} stroke={C.dark} strokeWidth="1" />
          <text x={0.5} y={-6} fontSize="6.5" fontWeight="bold" textAnchor="middle" fill={C.darker}>
            {dc ? "DC" : one ? "1φ" : "3~"}
          </text>
        </g>
      );
    }

    case "vfd":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-23} y={-28} width={46} height={56} rx={4} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.7" />
            <path d="M -20 -25 L 20 -25" stroke={C.white} strokeWidth="1.5" opacity="0.3" />
            {/* LCD */}
            <rect x={-17} y={-22} width={34} height={15} rx={2.5} fill={C.lcdDark} stroke={C.black} strokeWidth="1.3" />
            <rect x={-17} y={-22} width={34} height={6} rx={2.5} fill={C.white} opacity="0.12" />
            <text x={0} y={-11.5} fontSize="9" textAnchor="middle" fill={C.lcdGreen} fontFamily="monospace" fontWeight="bold">{readout ? readout.text : "50.0"}</text>
            {/* keypad */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const x = -16 + (i % 4) * 9.5;
              const y = -3 + Math.floor(i / 4) * 9;
              return (
                <g key={i}>
                  <rect x={x} y={y} width={7.5} height={6.5} rx={1.8} fill="url(#ps-body)" stroke={C.black} strokeWidth="0.9" />
                  <path d={`M ${x + 1.2} ${y + 1.4} L ${x + 6.3} ${y + 1.4}`} stroke={C.white} strokeWidth="1" opacity="0.8" />
                </g>
              );
            })}
            {/* run/stop */}
            <rect x={-17} y={17} width={15} height={8} rx={2.5} fill="url(#ps-green)" stroke={C.black} strokeWidth="1.1" />
            <ellipse cx={-11} cy={19.5} rx={4} ry={1.8} fill={C.white} opacity="0.5" />
            <rect x={2} y={17} width={15} height={8} rx={2.5} fill="url(#ps-red)" stroke={C.black} strokeWidth="1.1" />
            <ellipse cx={8} cy={19.5} rx={4} ry={1.8} fill={C.white} opacity="0.5" />
            <Vents x={-21} y={-6} n={4} w={4} />
            <Vents x={17} y={-6} n={4} w={4} />
          </g>
          <HeatSink n={5} w={46} h={56} />
          {/* I/O terminals: L,N top · DI1,COM bottom (matches terminalPos) */}
          {[-18, 18].map((x) => (
            <g key={`t${x}`}>
              <rect x={x - 2} y={-31} width={4} height={5} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={-30} r={3.4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <line x1={x - 1.8} y1={-30} x2={x + 1.8} y2={-30} stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
          {[-18, 18].map((x) => (
            <g key={`b${x}`}>
              <rect x={x - 2} y={27} width={4} height={5} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={30} r={3.4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <line x1={x - 1.8} y1={30} x2={x + 1.8} y2={30} stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
          <text x={-18} y={-34.5} fontSize="5.5" textAnchor="middle" fill={C.face} fontWeight="bold">L</text>
          <text x={18} y={-34.5} fontSize="5.5" textAnchor="middle" fill={C.face} fontWeight="bold">N</text>
          <text x={-18} y={38} fontSize="5.5" textAnchor="middle" fill={C.face} fontWeight="bold">DI1</text>
          <text x={18} y={38} fontSize="5.5" textAnchor="middle" fill={C.face} fontWeight="bold">COM</text>
        </g>
      );
    case "servo-drive":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-22} y={-28} width={44} height={56} rx={4} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -19 -25 L 19 -25" stroke={C.white} strokeWidth="1.6" opacity="0.85" />
            <rect x={-15} y={-22} width={30} height={13} rx={2.5} fill="#101c26" stroke={C.black} strokeWidth="1.3" />
            <text x={0} y={-12.5} fontSize="7.5" textAnchor="middle" fill={C.cyan} fontFamily="monospace" fontWeight="bold"> axis</text>
            <g transform="translate(0,2)">
              <circle r={8} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i * Math.PI * 2) / 10;
                return <line key={i} x1={Math.cos(a) * 6} y1={Math.sin(a) * 6} x2={Math.cos(a) * 7.6} y2={Math.sin(a) * 7.6} stroke={C.dark} strokeWidth="1" opacity="0.6" />;
              })}
              <circle r={4.5} fill={C.face} stroke={C.dark} strokeWidth="1" />
              <rect x={-1.4} y={-5.5} width={2.8} height={7} rx={1.2} fill={C.darker} />
            </g>
            <circle cx={-11} cy={18} r={3.6} fill={C.green} stroke={C.dark} strokeWidth="1" />
            <circle cx={0} cy={18} r={3.6} fill="url(#ps-amber)" stroke={C.dark} strokeWidth="1" />
            <circle cx={11} cy={18} r={3.6} fill="url(#ps-red)" stroke={C.dark} strokeWidth="1" />
            <ellipse cx={-12} cy={16.8} rx={1.6} ry={1} fill={C.white} opacity="0.6" />
          </g>
        </g>
      );

    case "multimeter":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-21} y={-28} width={42} height={56} rx={6} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.7" />
            <path d="M -18 -25 L 18 -25" stroke={C.white} strokeWidth="1.5" opacity="0.28" />
            <rect x={-15} y={-22} width={30} height={15} rx={2.5} fill="url(#ps-lcd)" stroke={C.black} strokeWidth="1.3" />
            <path d="M -14 -21 L 14 -21 L 10 -15 L -14 -15 Z" fill={C.white} opacity="0.4" />
            <text x={0} y={-11} fontSize="9" textAnchor="middle" fill={C.darker} fontFamily="monospace" fontWeight="bold">
              {readout ? readout.text : "000.0"}
            </text>
            <g transform="translate(0,4)">
              <circle r={11} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.5" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI * 2) / 12;
                return <line key={i} x1={Math.cos(a) * 8.5} y1={Math.sin(a) * 8.5} x2={Math.cos(a) * 10.5} y2={Math.sin(a) * 10.5} stroke={C.dark} strokeWidth="1.1" opacity="0.7" />;
              })}
              <circle r={6.5} fill={C.face} stroke={C.dark} strokeWidth="1.1" />
              <line x1={0} y1={0} x2={6} y2={-6.5} stroke={C.red} strokeWidth="2.4" strokeLinecap="round" />
              <circle r={2} fill={C.darker} />
            </g>
            <g>
              <circle cx={-10} cy={21} r={4} fill={C.black} stroke={C.metal2} strokeWidth="1.4" />
              <circle cx={10} cy={21} r={4} fill="url(#ps-red)" stroke={C.metal2} strokeWidth="1.4" />
              <circle cx={-10} cy={21} r={1.6} fill={C.darker} />
            </g>
          </g>
        </g>
      );
    case "clamp":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            {/* jaw */}
            <path d="M -11 -8 a 13 13 0 1 1 22 9" stroke="url(#ps-metal)" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M -11 -8 a 13 13 0 1 1 22 9" stroke={C.dark} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.6" />
            <path d="M -8 -10 a 10 10 0 0 1 14 4" stroke={C.white} strokeWidth="1.6" fill="none" opacity="0.6" />
            {/* body */}
            <rect x={-15} y={-4} width={30} height={36} rx={5} fill="url(#ps-dark)" stroke={C.black} strokeWidth="1.6" />
            <rect x={-10} y={2} width={20} height={11} rx={2} fill="url(#ps-lcd)" stroke={C.black} strokeWidth="1.2" />
            <text x={0} y={10.5} fontSize="7.5" textAnchor="middle" fill={C.darker} fontFamily="monospace" fontWeight="bold">
              {readout ? readout.text : "12.4A"}
            </text>
            <circle cx={-7} cy={23} r={3.6} fill="url(#ps-body)" stroke={C.black} strokeWidth="1" />
            <circle cx={6} cy={23} r={3.6} fill="url(#ps-body)" stroke={C.black} strokeWidth="1" />
            <path d="M -12 -1 L 12 -1" stroke={C.white} strokeWidth="1.2" opacity="0.25" />
          </g>
        </g>
      );
    case "voltmeter":
    case "ammeter": {
      const isV = type === "voltmeter";
      const t = Math.min(1, Math.max(0, readout?.frac ?? 0));
      const a = ((-140 + t * 280) * Math.PI) / 180;
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
          <circle r={22} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="2" />
          <circle r={18.5} fill="#f7f9fa" stroke={C.darker} strokeWidth="1.2" />
          <circle r={18.5} fill="url(#ps-gloss)" opacity="0.45" />
          {Array.from({ length: 9 }, (_, i) => {
            const ang = (-140 + i * 35) * (Math.PI / 180);
            const major = i % 4 === 0;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * (major ? 12 : 13.7)}
                y1={Math.sin(ang) * (major ? 12 : 13.7)}
                x2={Math.cos(ang) * 16}
                y2={Math.sin(ang) * 16}
                stroke={C.dark}
                strokeWidth={major ? 1.8 : 1.1}
              />
            );
          })}
          <line
            x1={Math.cos(a) * 3.5}
            y1={Math.sin(a) * 3.5}
            x2={Math.cos(a) * 16.5}
            y2={Math.sin(a) * 16.5}
            stroke={C.red}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle r={2.8} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
          <circle r={1} fill={C.darker} />
          <text x={0} y={13} fontSize="7.5" fontWeight="bold" textAnchor="middle" fill={C.dark}>
            {readout ? readout.text : isV ? "V" : "A"}
          </text>
          {/* glass reflection streak */}
          <path d="M -14 -10.5 A 17 17 0 0 1 5 -16 L -2 -9.5 A 10 10 0 0 0 -12 -6 Z" fill={C.white} opacity="0.55" />
          </g>
        </g>
      );
    }

    case "pt100":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-21} y={-9} width={27} height={18} rx={3} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -18 -6 L 3 -6" stroke={C.white} strokeWidth="1.4" opacity="0.85" />
            <text x={-7.5} y={4} fontSize="7.5" textAnchor="middle" fill={C.dark} fontWeight="bold" fontFamily="monospace">Pt100</text>
          </g>
          <path d="M 6 0 h 8 q 7 0 7 9 v 8" stroke="url(#ps-metal-h)" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <rect x={17} y={15} width={8} height={15} rx={4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
          <path d="M 19 17 L 19 27" stroke={C.white} strokeWidth="1.2" opacity="0.7" />
          <Nameplate x={-7.5} y={-14} w={26} text="4–20mA" color={C.greenDark} />
        </g>
      );
    case "pressure-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <Box w={28} h={28} />
          <g transform="translate(0,-4)">
            <circle r={8.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
            <circle r={6.5} fill={C.white} stroke={C.dark} strokeWidth="1" />
            {Array.from({ length: 8 }, (_, i) => {
              const ang = (-120 + i * 34) * (Math.PI / 180);
              return <line key={i} x1={Math.cos(ang) * 5} y1={Math.sin(ang) * 5} x2={Math.cos(ang) * 6.2} y2={Math.sin(ang) * 6.2} stroke={C.dark} strokeWidth="1" />;
            })}
            <line x1={0} y1={1} x2={3.5} y2={-4} stroke={C.red} strokeWidth="1.6" strokeLinecap="round" />
            <circle r={1.2} fill={C.darker} />
            <text x={0} y={-10.5} fontSize="5.5" textAnchor="middle" fill={C.redDark} fontWeight="bold">bar</text>
          </g>
          <path d="M -7 11 h 14 v 7 h -14 z" fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.3" />
          <rect x={-2.5} y={17} width={5} height={8} rx={1} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1.1" />
        </g>
      );
    case "proximity-sensor":
    case "photo-sensor": {
      const photo = type === "photo-sensor";
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-27} y={-7.5} width={39} height={15} rx={7.5} fill={photo ? "url(#ps-body)" : "url(#ps-dark)"} stroke={C.dark} strokeWidth="1.5" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={-23 + i * 5} y1={-6} x2={-23 + i * 5} y2={6} stroke={photo ? C.dark : C.black} strokeWidth="1" opacity="0.45" />
            ))}
            <rect x={12} y={-9.5} width={11} height={19} rx={2.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M 14 -7 L 14 7" stroke={C.white} strokeWidth="1.2" opacity="0.7" />
            {photo ? (
              <>
                <circle cx={17.5} cy={0} r={3.4} fill="url(#ps-lensR)" stroke={C.dark} strokeWidth="1" />
                <path d="M 22.5 -4.5 q 5 4.5 0 9" stroke={C.red} strokeWidth="1.4" fill="none" opacity="0.85" />
              </>
            ) : (
              <circle cx={17.5} cy={0} r={4} fill="#7d5fff" stroke={C.dark} strokeWidth="1.2" filter="url(#ps-glow)" />
            )}
            <circle cx={-15} cy={0} r={2.8} fill={C.green} stroke={C.dark} strokeWidth="0.9" />
            <text x={-5} y={2.5} fontSize="6" textAnchor="middle" fill={photo ? C.dark : C.face} fontWeight="bold">
              {photo ? "PE" : "NPN"}
            </text>
          </g>
        </g>
      );
    }
    case "level-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh-s)">
            <rect x={-19} y={-17} width={23} height={15} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.4" />
            <path d="M -16 -14 L 2 -14" stroke={C.white} strokeWidth="1.3" opacity="0.8" />
            <text x={-7.5} y={-6} fontSize="6" textAnchor="middle" fill={C.dark} fontWeight="bold">LVL</text>
          </g>
          <path d="M 4 -9.5 q 13 0 13 11 v 4" stroke="url(#ps-metal-h)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g filter="url(#ps-sh-s)">
            <circle cx={17} cy={12} r={7.5} fill="url(#ps-amber)" stroke={C.dark} strokeWidth="1.4" />
            <ellipse cx={14.5} cy={9.5} rx={3} ry={2} fill={C.white} opacity="0.6" />
          </g>
          <line x1={-19} y1={6} x2={-5} y2={6} stroke={C.dark} strokeWidth="1.3" opacity="0.55" />
        </g>
      );

    case "stone-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconStone} x={-17} y={-18.3} width={34} height={36.6} />
          </g>
        </g>
      );
    case "water-flow-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconFlow} x={-17} y={-18.3} width={34} height={36.6} />
          </g>
        </g>
      );
    case "thickness-sensor":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconThickness} x={-17} y={-18.3} width={34} height={36.6} />
          </g>
        </g>
      );
    case "plc":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-28} y={-26} width={56} height={52} rx={3.5} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -25 -23 L 25 -23" stroke={C.white} strokeWidth="1.6" opacity="0.9" />
            {/* display */}
            <rect x={-23} y={-20} width={27} height={16} rx={2.5} fill="#123a2a" stroke={C.black} strokeWidth="1.3" />
            <rect x={-23} y={-20} width={27} height={5.5} rx={2.5} fill={C.white} opacity="0.1" />
            <text x={-9.5} y={-9} fontSize="7.5" textAnchor="middle" fill={C.lcdGreen} fontFamily="monospace" fontWeight="bold">RUN</text>
            {/* I/O status LEDs aligned with their terminals */}
            {[0, 1, 2, 3].map((i) => {
              const x = -18 + i * 12;
              const on = io?.ins?.[i] ?? false;
              return (
                <circle key={`i${i}`} cx={x} cy={-23} r={2.2} fill={on ? C.green : "#5c6874"} stroke={C.dark} strokeWidth="0.8" filter={on ? "url(#ps-glow)" : undefined} />
              );
            })}
            {[0, 1, 2, 3].map((i) => {
              const x = -18 + i * 12;
              const on = io?.outs?.[i] ?? false;
              return (
                <circle key={`o${i}`} cx={x} cy={23} r={2.2} fill={on ? C.amber : "#5c6874"} stroke={C.dark} strokeWidth="0.8" filter={on ? "url(#ps-glow)" : undefined} />
              );
            })}
            {/* terminal rows */}
            {[0, 1].map((row) => (
              <g key={row}>
                <rect x={-23} y={2 + row * 11} width={46} height={9} rx={1.5} fill={C.darker} stroke={C.black} strokeWidth="1" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i}>
                    <rect x={-21 + i * 7.6} y={3.5 + row * 11} width={5.5} height={6} rx={1} fill="url(#ps-metal)" stroke={C.black} strokeWidth="0.8" />
                    <line x1={-19.5 + i * 7.6} y1={6.5 + row * 11} x2={-16.5 + i * 7.6} y2={6.5 + row * 11} stroke={C.dark} strokeWidth="1" />
                  </g>
                ))}
              </g>
            ))}
            <Nameplate x={17} y={-16} w={16} text="PLC" />
          </g>
          {/* I/O terminals: I0.x top, Q0.x bottom (matches terminalPos) */}
          {[-18, -6, 6, 18].map((x) => (
            <g key={`pt${x}`}>
              <rect x={x - 2} y={-31} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={-30} r={3.4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <line x1={x - 1.8} y1={-30} x2={x + 1.8} y2={-30} stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
          {[-18, -6, 6, 18].map((x) => (
            <g key={`pb${x}`}>
              <rect x={x - 2} y={24} width={4} height={7} fill="url(#ps-metal-h)" stroke={C.dark} strokeWidth="1" />
              <circle cx={x} cy={30} r={3.4} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.2" />
              <line x1={x - 1.8} y1={30} x2={x + 1.8} y2={30} stroke={C.dark} strokeWidth="1.2" />
            </g>
          ))}
          {["I0.0", "I0.1", "I0.2", "I0.3"].map((t, i) => (
            <text key={t} x={-18 + i * 12} y={-34.5} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">{t}</text>
          ))}
          {["Q0.0", "Q0.1", "Q0.2", "Q0.3"].map((t, i) => (
            <text key={t} x={-18 + i * 12} y={40} fontSize="5.5" textAnchor="middle" fill={C.dark} fontWeight="bold">{t}</text>
          ))}
          <DINSnip />
        </g>
      );
    case "plc-expansion":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-21} y={-26} width={42} height={52} rx={3.5} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -18 -23 L 18 -23" stroke={C.white} strokeWidth="1.5" opacity="0.9" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={-15} y={-19 + i * 11} width={30} height={8.5} rx={1.5} fill={C.darker} stroke={C.black} strokeWidth="1" />
                <rect x={-13} y={-17.5 + i * 11} width={11} height={5.5} rx={1} fill="url(#ps-metal)" stroke={C.black} strokeWidth="0.8" />
                <circle cx={11} cy={-14.7 + i * 11} r={2} fill={i % 2 === 0 ? C.green : C.metal2} stroke={C.dark} strokeWidth="0.8" />
              </g>
            ))}
            <Nameplate x={0} y={21} w={20} text="I/O" />
          </g>
          <DINSnip />
        </g>
      );
    case "analog-module":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-21} y={-26} width={42} height={52} rx={3.5} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.7" />
            <path d="M -18 -23 L 18 -23" stroke={C.white} strokeWidth="1.5" opacity="0.9" />
            <rect x={-14} y={-19} width={28} height={13} rx={2.5} fill="#101c26" stroke={C.black} strokeWidth="1.3" />
            <text x={0} y={-9.5} fontSize="7.5" textAnchor="middle" fill={C.cyan} fontFamily="monospace" fontWeight="bold">20.0mA</text>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={-14} y={-1 + i * 10} width={17} height={7.5} rx={1.5} fill={C.darker} stroke={C.black} strokeWidth="1" />
                <rect x={-12} y={0.5 + i * 10} width={8} height={4.5} rx={1} fill="url(#ps-metal)" stroke={C.black} strokeWidth="0.8" />
                <circle cx={9} cy={2.7 + i * 10} r={2.6} fill="url(#ps-copper)" stroke={C.dark} strokeWidth="1" />
              </g>
            ))}
          </g>
          <DINSnip />
        </g>
      );

    case "digital-input":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconDigitalIn} x={-21} y={-22.6} width={42} height={45.2} />
          </g>
        </g>
      );
    case "digital-output":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconDigitalOut} x={-21} y={-22.6} width={42} height={45.2} />
          </g>
        </g>
      );
    case "analog-input":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconAnalogIn} x={-21} y={-22.6} width={42} height={45.2} />
          </g>
        </g>
      );
    case "analog-output":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconAnalogOut} x={-21} y={-22.6} width={42} height={45.2} />
          </g>
        </g>
      );
    case "terminal-block":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <image href={iconTerminal} x={-22} y={-23.7} width={44} height={47.4} />
          </g>
        </g>
      );
    case "junction-box":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-23} y={-17} width={46} height={34} rx={4} fill="url(#ps-face)" stroke={C.dark} strokeWidth="1.7" />
            <rect x={-17} y={-11} width={34} height={22} rx={2.5} fill="url(#ps-body)" stroke={C.dark} strokeWidth="1.2" />
            <path d="M -15 -9 L 15 -9" stroke={C.white} strokeWidth="1.4" opacity="0.85" />
            {[[-9, 0], [9, 0], [0, -5.5], [0, 5.5]].map(([x, y]) => (
              <Screw key={`${x},${y}`} x={x} y={y} r={3.2} />
            ))}
            <path d="M -23 -13.5 L 23 -13.5" stroke={C.dark} strokeWidth="1" strokeDasharray="3 2.5" opacity="0.5" />
          </g>
          <text x={0} y={25} fontSize="7" textAnchor="middle" fill={C.dark} fontWeight="bold">JB</text>
        </g>
      );
    case "connector":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <circle r={15.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.9" />
            <circle r={11} fill="url(#ps-dark)" stroke={C.dark} strokeWidth="1.3" />
            <circle r={11} fill="url(#ps-gloss)" opacity="0.35" />
            <circle cx={-4} cy={-3} r={2.6} fill="url(#ps-copper)" stroke={C.black} strokeWidth="0.9" />
            <circle cx={4} cy={-3} r={2.6} fill="url(#ps-copper)" stroke={C.black} strokeWidth="0.9" />
            <rect x={-3.5} y={4} width={7} height={4.5} rx={1.2} fill={C.copper} stroke={C.black} strokeWidth="0.9" />
            <path d="M 15.5 -7 a 17 17 0 0 1 0 14" stroke="url(#ps-metal-h)" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 16.5 -5 a 14 14 0 0 1 0 10" stroke={C.white} strokeWidth="1.2" fill="none" opacity="0.6" />
          </g>
          <Nameplate x={0} y={-21} w={30} text="16A 230V" />
        </g>
      );
    // ---- §10 connectors ----
    case "header-8":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-30} y={-17} width={60} height={34} rx={2.5} fill="#2c313a" stroke={C.black} strokeWidth="1.6" />
            <rect x={-30} y={-17} width={60} height={7} fill="url(#ps-gloss)" opacity="0.22" />
            {pinsOfArt("header-8", 8).map((p, i) => (
              <g key={i}>
                <line x1={p.x} y1={p.y} x2={p.x} y2={p.y > 0 ? 17 : -17} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
                <circle cx={p.x} cy={p.y} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
                <circle cx={p.x} cy={p.y} r={1.3} fill="#14171c" />
              </g>
            ))}
          </g>
        </g>
      );
    case "usb-a":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-21} y={-15} width={42} height={27} rx={2.5} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.7" />
            <rect x={-15} y={-10} width={30} height={17} rx={1.5} fill="#20242a" stroke={C.black} strokeWidth="1.2" />
            <rect x={-11} y={-6} width={22} height={10} rx={1} fill="#3b3f46" />
            {[-9, -3, 3, 9].map((x) => (
              <rect key={x} x={x - 1} y={-5} width={2} height={8} rx={0.6} fill="#d9a441" />
            ))}
            <path d="M -18 -12 L 18 -12" stroke={C.white} strokeWidth="1.4" opacity="0.55" />
            {pinsOfArt("usb-a", 4).map((p, i) => (
              <g key={i}>
                <line x1={p.x} y1={p.y} x2={p.x} y2={12} stroke="url(#ps-metal-h)" strokeWidth="2.6" />
                <circle cx={p.x} cy={p.y} r={3.2} fill="url(#ps-metal)" stroke={C.dark} strokeWidth="1.1" />
              </g>
            ))}
          </g>
        </g>
      );
    case "jumper":
      return (
        <g>
          <Tab dir={-1} />
          <Tab dir={1} />
          <g filter="url(#ps-sh)">
            <rect x={-13} y={-9} width={26} height={18} rx={2.5} fill="#c23b3b" stroke={C.dark} strokeWidth="1.7" />
            <rect x={-13} y={-9} width={26} height={6} rx={2.5} fill="url(#ps-gloss)" opacity="0.4" />
            <rect x={-9.5} y={-3.5} width={7} height={7} rx={1.2} fill="#7d1f1f" stroke={C.black} strokeWidth="0.9" />
            <rect x={2.5} y={-3.5} width={7} height={7} rx={1.2} fill="#7d1f1f" stroke={C.black} strokeWidth="0.9" />
            <path d="M -6 0 L 6 0" stroke="#f0c9c9" strokeWidth="1.2" opacity="0.5" />
          </g>
        </g>
      );
    // ---- §11 combinational gates ----
    case "and-gate":
    case "or-gate":
    case "xor-gate":
    case "nand-gate":
    case "nor-gate":
    case "not-gate":
    case "schmitt":
      return <GateArt kind={type} />;
    case "adder":
      return <DipArt label="HA" pins={pinsOfArt("adder", 4)} />;
    case "decoder":
      return <DipArt label="BCD7" pins={pinsOfArt("decoder", 11)} />;
    // ---- §11 sequential ----
    case "jk-ff":
      return <DipArt label="JK" pins={pinsOfArt("jk-ff", 5)} />;
    case "d-ff":
      return <DipArt label="D" pins={pinsOfArt("d-ff", 4)} />;
    case "sr-latch":
      return <DipArt label="SR" pins={pinsOfArt("sr-latch", 4)} />;
    case "counter":
      return <DipArt label="CTR" pins={pinsOfArt("counter", 6)} />;
    case "shift-reg":
      return <DipArt label="SHF" pins={pinsOfArt("shift-reg", 6)} />;
    case "johnson":
      return <DipArt label="JON" pins={pinsOfArt("johnson", 5)} />;
  }
}
