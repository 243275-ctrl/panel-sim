/**
 * Procedural3D models for the P1 flagship components (§14).
 * Each model is built in local art space (origin = device anchor) with flip
 * baked into X positions (sx) so winding stays correct and label glyphs are
 * never mirrored; rotation is applied by the caller group — both match
 * `terminalPos` exactly (tested).
 */
import * as THREE from "three";
import {
  DARK_METAL,
  METAL,
  freshMat,
  labelPlane,
  mat,
  pinX,
  pinZ,
  roundedBox,
  screw,
  stud,
} from "./factories";

export interface GlDevice {
  id: string;
  type: string;
  x: number;
  y: number;
  rot?: number;
  flip?: boolean;
  lit: boolean;
  pressed: boolean;
  energized: boolean;
  params: Record<string, number>;
}

type Model = (g: THREE.Group, d: GlDevice, sx: number) => void;

/** resistor colour-code bands (4-band: digit, digit, multiplier, gold) */
const BAND = [
  "#1c1c1c", // black
  "#7b4b2a", // brown
  "#c0392b", // red
  "#d97706", // orange
  "#eab308", // yellow
  "#16a34a", // green
  "#2563eb", // blue
  "#7c3aed", // violet
  "#9ca3af", // gray
  "#f5f5f5", // white
];

export function resistorBands(r: number): string[] {
  const n = Math.max(1, Math.round(r));
  const exp = Math.floor(Math.log10(n));
  const mant = n / 10 ** exp;
  const d1 = Math.min(9, Math.floor(mant));
  const d2 = Math.min(9, Math.floor((mant - d1) * 10 + 0.5));
  const mult = Math.max(0, exp - 1);
  return [BAND[d1], BAND[d2], BAND[Math.min(9, mult)], "#d4a017"];
}

const models: Record<string, Model> = {
  // ---- axial resistor with value-driven colour bands ----
  resistor: (g, d, sx) => {
    const lead = METAL();
    g.add(pinX(sx * -30, sx * -9.5, 0, 1.1, 1.1, lead));
    g.add(pinX(sx * 9.5, sx * 30, 0, 1.1, 1.1, lead));
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 4.8, 19, 22),
      mat("#d9c8a0", { rough: 0.55 }),
    );
    body.rotation.z = Math.PI / 2;
    body.position.z = 1.1;
    g.add(body);
    const capGeo = new THREE.CylinderGeometry(4.9, 4.9, 1.4, 22);
    for (const cx of [-9.6, 9.6]) {
      const cap = new THREE.Mesh(capGeo, METAL());
      cap.rotation.z = Math.PI / 2;
      cap.position.set(cx, 0, 1.1);
      g.add(cap);
    }
    const bands = resistorBands(d.params.r ?? 100);
    const xs = [-6.2, -2.8, 0.6, 6.2];
    bands.forEach((c, i) => {
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(5.0, 5.0, 1.7, 22),
        mat(c, { rough: 0.45 }),
      );
      b.rotation.z = Math.PI / 2;
      b.position.set(xs[i], 0, 1.1);
      g.add(b);
    });
  },

  // ---- tactile pushbutton: base, bezel, plunger (drops when pressed) ----
  button: (g, d, sx) => {
    g.add(roundedBox(26, 26, 8, 3.5, mat("#2b2f36", { rough: 0.65 })));
    const bezel = pinZ(0, 0, 4, 6.4, 9.6, METAL());
    g.add(bezel);
    const plunger = pinZ(0, 0, 6.4, d.pressed ? 9.4 : 13, 6.4, freshMat("#c23b32", { rough: 0.4 }));
    g.add(plunger);
    g.add(pinX(sx * -13, sx * -30, 0, 1.1, 1.1, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 1.1, 1.1, METAL()));
    const tag = labelPlane("NO", 10, 5, { fg: "#cfd4da" });
    tag.position.set(0, 9.5, 4.9); // base front (4) + bevel
    g.add(tag);
  },

  // ---- pilot light: metal bezel + green lens (emissive when lit) ----
  lamp: (g, d, sx) => {
    g.add(roundedBox(20, 20, 10, 2.5, mat("#3a4048", { rough: 0.6 })));
    const bezel = pinZ(0, 0, 5, 7.6, 10.6, METAL());
    g.add(bezel);
    const lensMat = freshMat("#2f9e5f", {
      rough: 0.18,
      emissive: d.lit ? "#3af07f" : "#062d16",
    });
    lensMat.emissiveIntensity = d.lit ? 1.1 : 0.12;
    const lens = new THREE.Mesh(new THREE.SphereGeometry(8.6, 22, 16), lensMat);
    lens.scale.z = 0.62;
    lens.position.z = 8.4;
    g.add(lens);
    g.add(pinX(sx * -10, sx * -30, 0, 1.1, 1.1, METAL()));
    g.add(pinX(sx * 10, sx * 30, 0, 1.1, 1.1, METAL()));
    const tag = labelPlane("LED", 11, 4.6, { fg: "#aab2bb" });
    tag.position.set(0, 8.2, 5.9); // body front (5) + bevel
    g.add(tag);
  },

  // ---- DC supply module: labelled front, polarity marks, terminal studs ----
  source: (g, d, sx) => {
    g.add(roundedBox(44, 30, 12, 3, mat("#b3402f", { rough: 0.5 })));
    const v = d.params.v ?? 24;
    const front = 6.7; // extrude front + bevel
    const label = labelPlane(`DC ${v} V`, 26, 10, { fg: "#ffffff", size: 54 });
    label.position.set(0, -3, front + 0.2);
    g.add(label);
    const plus = labelPlane("+", 8, 7, { fg: "#ffe9e6", size: 60 });
    plus.position.set(sx * -17, -11.4, front + 0.2);
    g.add(plus);
    const minus = labelPlane("\u2212", 8, 7, { fg: "#e8eef4", size: 60 });
    minus.position.set(sx * 17, -11.4, front + 0.2);
    g.add(minus);
    g.add(pinX(sx * -22, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 22, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
    // vent grooves on the face
    for (let i = -1; i <= 1; i++) {
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(16, 1.4, 0.8),
        mat("#7e2a20", { rough: 0.7 }),
      );
      vent.position.set(0, -12.6 + i * 2.6, front + 0.1);
      g.add(vent);
    }
  },

  // ---- contactor: housing, face plate, screws, A1/A2 studs, status LED ----
  contactor: (g, d, sx) => {
    g.add(roundedBox(44, 44, 16, 3, mat("#23262b", { rough: 0.62 })));
    const front = 8.7; // extrude front + bevel
    const face = labelPlane("KM\nL1  L2  L3\nT1  T2  T3", 30, 17, {
      bg: "#eceff2",
      fg: "#14171c",
      size: 40,
    });
    face.position.set(0, 2, front + 0.2);
    g.add(face);
    for (const [sx2, sy] of [
      [-13, -17],
      [13, -17],
      [-13, 17],
      [13, 17],
    ] as const) {
      g.add(screw(sx2, sy, front));
    }
    const a1 = labelPlane("A1", 9, 5.5, { fg: "#dfe4ea" });
    a1.position.set(sx * -21, -8.5, front + 0.2);
    g.add(a1);
    const a2 = labelPlane("A2", 9, 5.5, { fg: "#dfe4ea" });
    a2.position.set(sx * 21, -8.5, front + 0.2);
    g.add(a2);
    // coil status LED
    const ledMat = freshMat(d.energized ? "#e2483c" : "#4a1512", {
      rough: 0.3,
      emissive: d.energized ? "#ff5a4c" : "#000000",
    });
    ledMat.emissiveIntensity = d.energized ? 1.2 : 0;
    const led = pinZ(16, -8, front, front + 1.6, 2, ledMat);
    g.add(led);
    g.add(pinX(sx * -22, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 22, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
  },

  // ---- feed-through terminal block: orange body, screws, metal divider ----
  "terminal-block": (g, _d, sx) => {
    g.add(roundedBox(50, 16, 14, 2, mat("#e07b39", { rough: 0.55 })));
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2, 16, 14.6),
      mat("#b8621f", { rough: 0.6 }),
    );
    g.add(wall);
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(46, 3.4, 1.2),
      DARK_METAL(),
    );
    rail.position.set(0, -5, 7.9); // body front (7) + bevel
    g.add(rail);
    g.add(screw(sx * -12, 0, 7.7, 3));
    g.add(screw(sx * 12, 0, 7.7, 3));
    g.add(pinX(sx * -25, sx * -30, 0, 0, 1.6, METAL()));
    g.add(pinX(sx * 25, sx * 30, 0, 0, 1.6, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
  },
};

export const MODELED_TYPES = Object.keys(models);

export function hasModel3d(type: string): boolean {
  return type in models;
}

/** device layers sit above the wires (wires z ≤ ~2, preview z = 40) */
export const DEVICE_Z = 9;

/** build a device model group in world coords (rotation about the anchor) */
export function buildDeviceGroup(d: GlDevice): THREE.Group {
  const model = models[d.type];
  const g = new THREE.Group();
  if (model) model(g, d, d.flip ? -1 : 1);
  g.position.set(d.x, d.y, DEVICE_Z);
  g.rotation.z = ((d.rot ?? 0) * Math.PI) / 180;
  return g;
}
