/**
 * Procedural3D models for the P1 flagship components (§14).
 * Each model is built in local art space (origin = device anchor) with flip
 * baked into X positions (sx) so winding stays correct and label glyphs are
 * never mirrored; rotation is applied by the caller group — both match
 * `terminalPos` exactly (tested).
 */
import { BB_PITCH, bbRails, bbRows } from "../data/breadboard";
import { pinLocal } from "../data/pins";
import * as THREE from "three";
import {
  BRASS,
  CHROME,
  COPPER,
  DARK_METAL,
  METAL,
  PLASTIC_BLACK,
  PLASTIC_DARK,
  PLASTIC_GREY,
  PLASTIC_TECH,
  PLASTIC_WHITE,
  PCB_BLUE,
  PCB_GREEN,
  RUBBER,
  STEEL,
  dinClip,
  freshMat,
  heatSink,
  knurl,
  labelPlane,
  mat,
  pinX,
  pinZ,
  roundedBox,
  screw,
  screwPhillips,
  stud,
  termPort,
  vents,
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
  /** E6: spinning motors (encoder pulse LEDs), channel bits (rgb/seg7), LCD text */
  spin?: boolean;
  chans?: boolean[];
  text?: [string, string];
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

  // ---- two-pole DIN feed-through terminal block: barriers, clamps, IDs ----
  "terminal-block": (g, _d, sx) => {
    // two separately moulded insulated sections (the two electrical terminals)
    for (const x of [-12.5, 12.5]) {
      const section = roundedBox(24, 18, 14, 1.4, mat(x < 0 ? "#e07b39" : "#d87534", { rough: 0.52 }));
      section.position.x = x;
      g.add(section);
      // top-facing wire-entry bore and recessed metal clamp
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.9, 18), mat("#24272b", { rough: 0.82 }));
      bore.position.set(x, -5.3, 7.5);
      g.add(bore);
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.2, 4), BRASS());
      clamp.position.set(x, 0, 7.8);
      g.add(clamp);
      g.add(screwPhillips(x, 0, 8.7, 2.2));
      const id = labelPlane(x < 0 ? "1" : "2", 4.5, 3.5, { fg: "#fff1de", size: 24 });
      id.position.set(x, 5.5, 7.4);
      g.add(id);
      const wireMark = labelPlane("1", 3.5, 3, { fg: "#292521", size: 22 });
      wireMark.position.set(x, -5.3, 8.05);
      g.add(wireMark);
    }
    // central insulating barrier and DIN rail clip
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 18, 14.8), mat("#b8621f", { rough: 0.6 }));
    g.add(wall);
    g.add(dinClip(0, 0, -8));
    const rail = new THREE.Mesh(new THREE.BoxGeometry(45, 2.4, 1.2), DARK_METAL());
    rail.position.set(0, 9.2, -4.8);
    g.add(rail);
    // wire connections remain at the established ±30 terminal coordinates
    g.add(pinX(sx * -25, sx * -30, 0, 0, 1.6, METAL()));
    g.add(pinX(sx * 25, sx * 30, 0, 0, 1.6, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
  },

  // ---- §1 silicon diode: axial body, cathode band, value tag ----
  diode: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -7.5, 0, 1.1, 1.1, METAL()));
    g.add(pinX(sx * 7.5, sx * 30, 0, 1.1, 1.1, METAL()));
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.6, 15, 20),
      mat("#26292e", { rough: 0.5 }),
    );
    body.rotation.z = Math.PI / 2;
    body.position.z = 1.1;
    g.add(body);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(3.72, 3.72, 2.4, 20),
      mat("#d8dce2", { rough: 0.35 }),
    );
    band.rotation.z = Math.PI / 2;
    band.position.set(sx * 5, 0, 1.1); // cathode end (term1 side)
    g.add(band);
    const tag = labelPlane("1N4007", 11, 3.4, { fg: "#9aa2ab", size: 24 });
    tag.position.set(sx * -2, 0, 4.9);
    g.add(tag);
  },

  // ---- §1 zener: glass body, black cathode band ----
  zener: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -7.5, 0, 1.1, 1.1, METAL()));
    g.add(pinX(sx * 7.5, sx * 30, 0, 1.1, 1.1, METAL()));
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 14, 20),
      mat("#e07a2f", { rough: 0.35 }),
    );
    body.rotation.z = Math.PI / 2;
    body.position.z = 1.1;
    g.add(body);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(3.52, 3.52, 2.4, 20),
      mat("#1c1c1c", { rough: 0.5 }),
    );
    band.rotation.z = Math.PI / 2;
    band.position.set(sx * 4.6, 0, 1.1);
    g.add(band);
    const tag = labelPlane("5V1", 8, 3.4, { fg: "#5b3416", size: 24 });
    tag.position.set(sx * -2, 0, 4.7);
    g.add(tag);
  },

  // ---- §1 polarized capacitor: lying electrolytic can, − stripe, + mark ----
  "cap-polar": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -11.5, 0, 0, 1.2, METAL()));
    g.add(pinX(sx * 11.5, sx * 30, 0, 0, 1.2, METAL()));
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.5, 22, 24),
      mat("#1f3a5f", { rough: 0.45 }),
    );
    can.rotation.z = Math.PI / 2;
    g.add(can);
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(6.58, 6.58, 4.5, 24),
      mat("#c9d2dc", { rough: 0.5 }),
    );
    stripe.rotation.z = Math.PI / 2;
    stripe.position.set(sx * 7.6, 0, 0);
    g.add(stripe);
    const minus1 = labelPlane("−", 3.4, 3.4, { fg: "#14171c", size: 40 });
    minus1.position.set(sx * 7.6, 0, 6.75);
    g.add(minus1);
    const plus = labelPlane("+", 5, 5, { fg: "#ffffff", size: 46 });
    plus.position.set(sx * -9.5, 0, 6.7);
    g.add(plus);
    const tag = labelPlane("100µF", 11, 4, { fg: "#aab2bb", size: 26 });
    tag.position.set(sx * -2.5, -3.4, 6.2);
    g.add(tag);
  },

  // ---- §4 cells: shared barrel builder (AA / AAA / D) ----
  ...(function () {
    const cell =
      (len: number, r: number, tag: string): Model =>
      (g, _d, sx) => {
        g.add(pinX(sx * -30, sx * -(len / 2 + 2), 0, 0, 1.2, METAL()));
        g.add(pinX(sx * (len / 2 + 2), sx * 30, 0, 0, 1.2, METAL()));
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r, len, 22),
          mat("#2e7d4f", { rough: 0.5 }),
        );
        barrel.rotation.z = Math.PI / 2;
        g.add(barrel);
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(r + 0.05, r + 0.05, 3.4, 22),
          mat("#d8dce2", { rough: 0.4 }),
        );
        band.rotation.z = Math.PI / 2;
        band.position.x = sx * (len / 2 - 4);
        g.add(band);
        const nub = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.42, r * 0.42, 3, 16),
          mat("#c6ccd4", { metal: 0.3, rough: 0.4 }),
        );
        nub.rotation.z = Math.PI / 2;
        nub.position.x = sx * -(len / 2 + 1.2);
        g.add(nub);
        const label = labelPlane(tag, Math.max(10, len * 0.5), r * 1.3, {
          fg: "#ffffff",
          size: 34,
        });
        label.position.set(sx * -2, 0, r + 0.25);
        g.add(label);
        const plus = labelPlane("+", 4, 4, { fg: "#9ff0bd", size: 40 });
        plus.position.set(sx * -(len / 2 - 1), -r * 0.55, r + 0.3);
        g.add(plus);
      };
    return {
      "battery-aa": cell(34, 5.5, "AA"),
      "battery-aaa": cell(30, 4.6, "AAA"),
      "battery-1.5v": cell(28, 7, "1.5 V"),
    } as Record<string, Model>;
  })(),

  // ---- §49 V block: snap terminals on top, polarity marks ----
  "battery-9v": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -13, 0, 0, 1.2, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 0, 1.2, METAL()));
    g.add(roundedBox(26, 30, 13, 2.5, mat("#23262b", { rough: 0.6 })));
    for (const x of [-5, 5]) {
      const snap = new THREE.Mesh(
        new THREE.CylinderGeometry(3, 3, 4.5, 16),
        METAL(),
      );
      snap.position.set(x, -17, 0);
      g.add(snap);
    }
    const face = labelPlane("9 V", 16, 9, { fg: "#ffffff", size: 46 });
    face.position.set(0, -2, 7.4);
    g.add(face);
    const plus = labelPlane("+", 5, 5, { fg: "#9ff0bd", size: 44 });
    plus.position.set(sx * -8.5, 9.5, 7.4);
    g.add(plus);
    const minus = labelPlane("−", 5, 5, { fg: "#e8eef4", size: 46 });
    minus.position.set(sx * 8.5, 9.5, 7.4);
    g.add(minus);
  },

  // ---- §4 coin cell: CR2032 disc facing the viewer ----
  "coin-cell": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -10.5, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 10.5, sx * 30, 0, 0, 1.1, METAL()));
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(10, 10, 4.4, 28),
      mat("#9aa2ab", { metal: 0.3, rough: 0.45 }),
    );
    disc.rotation.x = Math.PI / 2;
    g.add(disc);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(7.8, 7.8, 1, 28),
      mat("#c6ccd4", { metal: 0.3, rough: 0.4 }),
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 2.4;
    g.add(cap);
    const tag = labelPlane("CR2032", 13, 4, { fg: "#3c4148", size: 26 });
    tag.position.set(0, -1.5, 3.05);
    g.add(tag);
    const plus = labelPlane("+", 4.4, 4.4, { fg: "#3c4148", size: 40 });
    plus.position.set(sx * -9.5, 6.5, 3.05);
    g.add(plus);
  },

  // ---- §4 bio cells: organic blob + Cu/Zn electrodes ----
  potato: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -12, 0, 0.5, 1.1, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0.5, 1.1, METAL()));
    const blob = new THREE.Mesh(
      new THREE.SphereGeometry(9, 22, 16),
      mat("#c9a86a", { rough: 0.9 }),
    );
    blob.scale.set(1.5, 1.02, 0.85);
    blob.position.y = 1.5;
    g.add(blob);
    const cu = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 15, 14),
      mat("#b87333", { metal: 0.3, rough: 0.5 }),
    );
    cu.position.set(sx * -5, -7.5, 0);
    g.add(cu);
    const zn = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 13, 14),
      mat("#9aa2ab", { metal: 0.3, rough: 0.45 }),
    );
    zn.position.set(sx * 5, -6.5, 0);
    g.add(zn);
    const t1 = labelPlane("Cu", 5, 3, { fg: "#7c4a1e", size: 26 });
    t1.position.set(sx * -5, -15.8, 1.6);
    g.add(t1);
    const t2 = labelPlane("Zn", 5, 3, { fg: "#3c4148", size: 26 });
    t2.position.set(sx * 5, -13.6, 1.6);
    g.add(t2);
  },

  lemon: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -13, 0, 0.5, 1.1, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 0.5, 1.1, METAL()));
    const blob = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 22, 16),
      mat("#eab308", { rough: 0.75 }),
    );
    blob.scale.set(1.65, 1, 0.82);
    blob.position.y = 2;
    g.add(blob);
    for (const tx of [-13.5, 13.5]) {
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(2.6, 14, 10),
        mat("#d97706", { rough: 0.75 }),
      );
      tip.scale.set(0.8, 1, 0.8);
      tip.position.set(tx, 2, 0);
      g.add(tip);
    }
    const cu = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 14, 14),
      mat("#b87333", { metal: 0.3, rough: 0.5 }),
    );
    cu.position.set(sx * -5, -6.5, 0);
    g.add(cu);
    const zn = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 12, 14),
      mat("#9aa2ab", { metal: 0.3, rough: 0.45 }),
    );
    zn.position.set(sx * 5, -5.5, 0);
    g.add(zn);
    const t1 = labelPlane("Cu", 5, 3, { fg: "#7c4a1e", size: 26 });
    t1.position.set(sx * -5, -14.4, 1.6);
    g.add(t1);
    const t2 = labelPlane("Zn", 5, 3, { fg: "#3c4148", size: 26 });
    t2.position.set(sx * 5, -12.4, 1.6);
    g.add(t2);
  },

  // ---- §2 live inputs: sensor/switch models (E3) ----
  "slide-switch": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -13, 0, 0, 1.2, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 0, 1.2, METAL()));
    g.add(roundedBox(26, 15, 7, 2, mat("#2b2f36", { rough: 0.65 })));
    const groove = new THREE.Mesh(
      new THREE.BoxGeometry(17, 4, 1),
      mat("#14171c", { rough: 0.8 }),
    );
    groove.position.set(0, 0, 3.8);
    g.add(groove);
    // bright stainless actuator track, detents and raised slider cap
    const bezel = roundedBox(19, 5.4, 0.8, 1.1, CHROME());
    bezel.position.set(0, 0, 4.2);
    g.add(bezel);
    for (const px of [-6, 0, 6]) {
      const detent = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 0.35), mat("#545b64", { rough: 0.65 }));
      detent.position.set(px, 0, 4.75);
      g.add(detent);
    }
    const knob = roundedBox(7, 9, 3.4, 1.6, CHROME());
    knob.position.set(sx * -5, 0, 5.2);
    g.add(knob);
    const index = new THREE.Mesh(new THREE.BoxGeometry(1, 4.2, 0.45), mat("#4d5560", { rough: 0.65 }));
    index.position.set(sx * -5, 0, 7.05);
    g.add(index);
    for (const px of [-10, 10]) g.add(screwPhillips(px, 0, 3.8, 1.35));
    const onOff = labelPlane("OFF       ON", 16, 3.4, { fg: "#e5e9ed", size: 23 });
    onOff.position.set(0, 5.2, 3.7);
    g.add(onOff);
  },

  ldr: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -8, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 8, sx * 30, 0, 0, 1.1, METAL()));
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 8, 2.6, 24),
      mat("#3d3428", { rough: 0.85 }),
    );
    disc.rotation.x = Math.PI / 2;
    g.add(disc);
    // serpentine photo-track on the face
    for (let i = -2; i <= 2; i++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(9, 1.2, 0.5),
        mat("#d9b96a", { rough: 0.6 }),
      );
      strip.position.set(0, i * 2.6, 1.5);
      g.add(strip);
    }
    const tag = labelPlane("LDR", 8, 3.4, { fg: "#d9b96a", size: 24 });
    tag.position.set(0, -10.6, 1.4);
    g.add(tag);
  },

  photodiode: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -7, 0, 1, 1.1, METAL()));
    g.add(pinX(sx * 7, sx * 30, 0, 1, 1.1, METAL()));
    g.add(roundedBox(13, 9, 4.5, 1.2, mat("#23262b", { rough: 0.55 })));
    const win = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3, 0.8, 18),
      mat("#16324a", { rough: 0.25 }),
    );
    win.rotation.x = Math.PI / 2;
    win.position.z = 2.6;
    g.add(win);
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 8.4, 4.6),
      mat("#d8dce2", { rough: 0.4 }),
    );
    band.position.x = sx * 4.6;
    g.add(band);
  },

  "ambient-light": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -11, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 11, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(24, 15, 3.6, 1.6, PCB_GREEN()));
    const sensorPkg = roundedBox(12, 11, 4, 1.4, PLASTIC_BLACK());
    sensorPkg.position.set(0, -1, 2.1);
    g.add(sensorPkg);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.8, 10, 28), CHROME());
    bezel.position.set(0, -1, 4.3);
    g.add(bezel);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#202b32", roughness: 0.18, transmission: 0.12, clearcoat: 0.8 }));
    dome.position.set(0, -1, 3.2);
    g.add(dome);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#4c91b3", { rough: 0.2 }));
    eye.position.set(0, -1, 3.4);
    g.add(eye);
    const id = labelPlane("ALS · LUX", 10, 3, { fg: "#c7d6cd", size: 22 });
    id.position.set(0, 5, 2.5);
    g.add(id);
  },

  "flex-sensor": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -20, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 20, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(42, 11, 2.2, 1.2, mat("#d1844b", { rough: 0.72 })));
    const resistive = roundedBox(31, 7.2, 0.8, 0.4, mat("#282b30", { rough: 0.8 }));
    resistive.position.z = 1.45;
    g.add(resistive);
    // printed serpentine copper electrodes on flexible polyimide film
    for (let i = -2; i <= 2; i++) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(30, 0.75, 0.4), mat("#d5aa4c", { metal: 0.64, rough: 0.42 }));
      trace.position.set(0, i * 1.35, 1.95);
      g.add(trace);
    }
    for (const xx of [-13, 13]) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.2, 0.4), BRASS());
      bridge.position.set(xx, 0, 1.95);
      g.add(bridge);
    }
    for (const px of [-17.5, 17.5]) {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(4, 8.6, 1.8),
        METAL(),
      );
      pad.position.x = px;
      g.add(pad);
    }
    const tag = labelPlane("FLEX", 9, 3.2, { fg: "#9aa2ab", size: 24 });
    tag.position.set(0, -6.4, 1.1);
    g.add(tag);
  },

  "force-sensor": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -11, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 11, sx * 30, 0, 0, 1.1, METAL()));
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(10, 10, 2.2, 26),
      mat("#e8e3da", { rough: 0.8 }),
    );
    pad.rotation.x = Math.PI / 2;
    g.add(pad);
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 6.4, 0.7, 26),
      mat("#c4bfb6", { rough: 0.8 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.z = 1.4;
    g.add(ring);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.8, 10, 32), CHROME());
    bezel.position.z = 1.6;
    g.add(bezel);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.9, 24), mat("#9a958c", { rough: 0.8 }));
    core.rotation.x = Math.PI / 2;
    core.position.z = 1.5;
    g.add(core);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 0.65, 20), mat("#c7c1b5", { metal: 0.18, rough: 0.55 }));
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 2.15;
    g.add(cap);
    const id = labelPlane("FSR · 10 kg", 12, 3.2, { fg: "#57544e", size: 22 });
    id.position.set(0, 8, 1.2);
    g.add(id);
  },

  "ir-sensor": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -12, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(24, 16, 6, 1.8, mat("#1b1e23", { rough: 0.6 })));
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.6, 1.6, 20),
      mat("#101317", { rough: 0.3 }),
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(sx * -3, 0, 3.6);
    g.add(lens);
    const lensRing = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.72, 10, 28), CHROME());
    lensRing.position.set(sx * -3, 0, 4.1);
    g.add(lensRing);
    const window = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.6, 24), new THREE.MeshPhysicalMaterial({ color: "#254a5e", roughness: 0.2, transmission: 0.35, thickness: 0.3 }));
    window.rotation.x = Math.PI / 2;
    window.position.set(sx * -3, 0, 4.35);
    g.add(window);
    const ic = roundedBox(6, 4.5, 1.2, 0.45, PLASTIC_BLACK());
    ic.position.set(sx * 4, 5, 3.3);
    g.add(ic);
    const led = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 1.4, 14),
      freshMat("#e2483c", { rough: 0.3, emissive: "#ff5a4c" }),
    );
    led.rotation.x = Math.PI / 2;
    led.position.set(sx * 7, -3.5, 3.5);
    g.add(led);
    const tag = labelPlane("IR", 6, 3.4, { fg: "#9aa2ab", size: 26 });
    tag.position.set(sx * 6.5, 4, 3.2);
    g.add(tag);
  },

  ultrasonic: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -19, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 19, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(38, 20, 3, 1.6, PCB_BLUE()));
    // solder mask traces and the compact timing/driver electronics
    for (const [tx, ty, w, h] of [[-14, 6, 8, 0.65], [14, 6, 8, 0.65], [-15, -7, 7, 0.55], [15, -7, 7, 0.55]] as const) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), mat("#d5a64b", { metal: 0.72, rough: 0.38 }));
      trace.position.set(tx, ty, 1.75);
      g.add(trace);
    }
    const ic = roundedBox(7, 5, 1.5, 0.5, PLASTIC_BLACK());
    ic.position.set(0, 7, 2.05);
    g.add(ic);
    for (const [cx, cy] of [[-13, 8], [13, 8], [-15, -7], [15, -7]] as const) {
      const part = roundedBox(3, 2, 1.5, 0.35, mat("#d8d5c8", { rough: 0.55 }));
      part.position.set(cx, cy, 2.05);
      g.add(part);
    }
    for (const tx of [-9, 9]) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 6, 2.4, 22),
        mat("#9aa2ab", { metal: 0.3, rough: 0.45 }),
      );
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(tx, 0, 2.6);
      g.add(mesh);
      const inner = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 3.4, 0.8, 18),
        mat("#5f666e", { rough: 0.6 }),
      );
      inner.rotation.x = Math.PI / 2;
      inner.position.set(tx, 0, 4);
      g.add(inner);
    }
    const tag = labelPlane("HC-SR04", 16, 3.4, { fg: "#e6edf2", size: 24 });
    tag.position.set(0, 9.2, 2.2);
    g.add(tag);
  },

  pir: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -13, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(30, 18, 7, 2.4, PLASTIC_WHITE()));
    const domeMat = new THREE.MeshPhysicalMaterial({ color: "#f7f4ec", roughness: 0.28, transmission: 0.16, thickness: 0.7, clearcoat: 0.5 });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(8.6, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat,
    );
    dome.scale.y = 0.85;
    dome.position.z = 3.6;
    g.add(dome);
    // concentric Fresnel ridges follow the dome's optical surface
    for (const [radius, z] of [[7.3, 5.8], [6.2, 7.1], [4.8, 8.5], [3.1, 9.7]] as const) {
      const ridge = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.22, 5, 40), mat("#ffffff", { rough: 0.28 }));
      ridge.position.z = z;
      g.add(ridge);
    }
    g.add(screwPhillips(sx * -10, 6.2, 3.8, 1.7));
    g.add(screwPhillips(sx * 10, 6.2, 3.8, 1.7));
    const tag = labelPlane("PIR · 12V", 12, 3.8, { fg: "#5b6470", size: 24 });
    tag.position.set(0, -6.4, 3.75);
    g.add(tag);
  },

  "tilt-switch": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -11, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 11, sx * 30, 0, 0, 1.1, METAL()));
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.4, 22, 20),
      mat("#dfe6ec", { rough: 0.3 }),
    );
    tube.rotation.z = Math.PI / 2;
    g.add(tube);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 16, 12),
      mat("#5b6470", { metal: 0.3, rough: 0.4 }),
    );
    ball.position.x = sx * 6;
    g.add(ball);
    const tag = labelPlane("NO", 6, 3.4, { fg: "#3c4148", size: 26 });
    tag.position.set(sx * -5, -6, 1.6);
    g.add(tag);
  },

  "tilt-switch-2": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -11, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 11, sx * 30, 0, 0, 1.1, METAL()));
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.4, 22, 20),
      mat("#dfe6ec", { rough: 0.3 }),
    );
    tube.rotation.z = Math.PI / 2;
    g.add(tube);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 16, 12),
      mat("#5b6470", { metal: 0.3, rough: 0.4 }),
    );
    ball.position.x = sx * -6;
    g.add(ball);
    const tag = labelPlane("NC", 6, 3.4, { fg: "#3c4148", size: 26 });
    tag.position.set(sx * 5, -6, 1.6);
    g.add(tag);
  },

  tmp36: (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -5, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 5, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(11, 11, 5, 1.4, mat("#23262b", { rough: 0.55 })));
    const face = labelPlane("TMP36", 9.4, 5, { fg: "#cfd4da", size: 26 });
    face.position.set(0, 1.4, 2.7);
    g.add(face);
    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.6, 12),
      mat("#cfd4da", { rough: 0.5 }),
    );
    dot.rotation.x = Math.PI / 2;
    dot.position.set(sx * -3.4, -3.2, 2.7);
    g.add(dot);
  },

  "gas-sensor": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -9, 0, 0, 1.2, METAL()));
    g.add(pinX(sx * 9, sx * 30, 0, 0, 1.2, METAL()));
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(9, 9, 3.4, 24),
      mat("#b9bec6", { metal: 0.3, rough: 0.5 }),
    );
    base.rotation.x = Math.PI / 2;
    g.add(base);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mat("#8b929b", { metal: 0.3, rough: 0.55 }),
    );
    dome.scale.y = 0.7;
    dome.position.z = 1.8;
    g.add(dome);
    // mesh screen rings
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.6 - i * 1.3, 0.3, 8, 24),
        mat("#5f666e", { rough: 0.6 }),
      );
      ring.position.z = 4.4 - i * 0.7;
      g.add(ring);
    }
    const tag = labelPlane("MQ", 7, 3.6, { fg: "#3c4148", size: 26 });
    tag.position.set(0, -11.6, 1.8);
    g.add(tag);
  },

  "keypad-4x4": (g, _d, sx) => {
    g.add(roundedBox(34, 34, 4, 2, mat("#23262b", { rough: 0.65 })));
    const front = 2.7;
    const legends = ["1", "2", "3", "A", "4", "5", "6", "B", "7", "8", "9", "C", "*", "0", "#", "D"];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const x = -11.5 + c * 7.7, y = -11.5 + r * 7.7;
        const key = roundedBox(6.1, 6.1, 2.2, 0.9, mat(r === 0 && c === 0 ? "#cfd4da" : "#3a4048", { rough: 0.55 }));
        key.position.set(x, y, front + 0.4);
        g.add(key);
        const legend = labelPlane(legends[r * 4 + c], 3, 3.2, { fg: r === 0 && c === 0 ? "#20242a" : "#eef1f4", size: 24 });
        legend.position.set(x, y, front + 1.65);
        g.add(legend);
      }
    const tag = labelPlane("4×4", 12, 4, { fg: "#9aa2ab", size: 26 });
    tag.position.set(0, 14.4, front);
    g.add(tag);
    // side terminals0/1
    g.add(pinX(sx * -30, sx * -17, 0, 1, 1.2, METAL()));
    g.add(pinX(sx * 17, sx * 30, 0, 1, 1.2, METAL()));
    // extra pins: top row y −17→−31, bottom row y17→31 (matches terminalPos)
    for (const x of [-18, 0, 18]) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 14, 12), METAL());
      top.position.set(x, -24, 1);
      g.add(top);
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 14, 12), METAL());
      bot.position.set(x, 24, 1);
      g.add(bot);
    }
  },

  "dip-switch": (g, _d, sx) => {
    g.add(pinX(sx * -30, sx * -14, 0, 0, 1.2, METAL()));
    g.add(pinX(sx * 14, sx * 30, 0, 0, 1.2, METAL()));
    g.add(roundedBox(28, 15, 6, 1.8, mat("#2b2f36", { rough: 0.65 })));
    const front = 3.7;
    for (let i = 0; i < 3; i++) {
      const nub = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 7, 1.8),
        mat("#c6ccd4", { metal: 0.3, rough: 0.4 }),
      );
      nub.position.set(-8.5 + i * 8.5, i % 2 === 0 ? -2.2 : 2.2, front);
      g.add(nub);
      const rockerMark = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4, 0.45), mat("#58616b", { rough: 0.6 }));
      rockerMark.position.set(-8.5 + i * 8.5, i % 2 === 0 ? -2.2 : 2.2, front + 1.05);
      g.add(rockerMark);
      const tag = labelPlane(String(i + 1), 3, 3, { fg: "#d8dde2", size: 24 });
      tag.position.set(-8.5 + i * 8.5, -5.8, front + 0.2);
      g.add(tag);
    }
    // extra poles: top/bottom rows at x=±18 (matches terminalPos)
    for (const x of [-18, 18]) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 24, 12), METAL());
      top.position.set(x, -19, 1);
      g.add(top);
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 24, 12), METAL());
      bot.position.set(x, 19, 1);
      g.add(bot);
    }
  },

  // ---- §3 outputs (E6): light, motion, displays ----
  led: (g, d, sx) => {
    const colors = ["#ff3b30", "#22c55e", "#ffd60a", "#3b82f6", "#f5f5f5", "#ff9500"];
    const c = colors[Math.min(5, Math.max(0, Math.round(d.params.color ?? 0)))];
    g.add(pinX(sx * -30, sx * -6, 0, 3, 1.1, METAL()));
    g.add(pinX(sx * 6, sx * 30, 0, 3, 1.1, METAL()));
    const domeMat = freshMat(c, {
      rough: 0.2,
      emissive: d.lit ? c : "#000000",
    });
    domeMat.emissiveIntensity = d.lit ? 0.9 : 0;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.5, 20, 14), domeMat);
    dome.scale.z = 0.75;
    dome.position.z = 4.6;
    g.add(dome);
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(5.4, 5.4, 2.4, 18),
      mat("#b9bec6", { rough: 0.4 }),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.z = 1.6;
    g.add(collar);
  },

  "rgb-led": (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -7, 0, 2, 1, METAL()));
    g.add(pinX(sx * 7, sx * 30, 0, 2, 1, METAL()));
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 10), METAL());
    top.position.set(0, -24, 1);
    g.add(top);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 10), METAL());
    bot.position.set(0, 24, 1);
    g.add(bot);
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(7, 20, 14),
      mat("#20242a", { rough: 0.35 }),
    );
    shell.scale.z = 0.75;
    shell.position.z = 4.4;
    g.add(shell);
    const cols = ["#ff3b30", "#22c55e", "#3b82f6"];
    const pos: [number, number][] = [
      [-3.2, 1.4],
      [0, -2.2],
      [3.2, 1.4],
    ];
    cols.forEach((c, i) => {
      const on = d.chans?.[i];
      const m = freshMat(c, { rough: 0.25, emissive: on ? c : "#0a0a0a" });
      m.emissiveIntensity = on ? 1 : 0.06;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), m);
      dot.scale.z = 0.5;
      dot.position.set(pos[i][0], pos[i][1], 8.4);
      g.add(dot);
    });
  },

  bulb: (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -5, 0, 3, 1.1, METAL()));
    g.add(pinX(sx * 5, sx * 30, 0, 3, 1.1, METAL()));
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 22, 16),
      freshMat("#dfe6ec", {
        rough: 0.15,
        emissive: d.lit ? "#ffd48a" : "#000000",
      }),
    );
    glass.material.emissiveIntensity = d.lit ? 0.85 : 0;
    glass.scale.z = 1.05;
    glass.position.set(0, -3, 6.5);
    g.add(glass);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.2, 6, 18),
      mat("#b98a3a", { metal: 0.3, rough: 0.5 }),
    );
    base.rotation.x = Math.PI / 2;
    base.position.set(0, -3, 1.2);
    g.add(base);
    const fil = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.5, 0.5),
      freshMat(d.lit ? "#ff8c1a" : "#8b929b", { rough: 0.5, emissive: d.lit ? "#ff8c1a" : "#000000" }),
    );
    fil.position.set(0, -3, 6.5);
    g.add(fil);
  },

  neopixel: (g, d, sx) => {
    g.add(roundedBox(22, 13, 3, 1.4, mat("#171a1f", { rough: 0.7 })));
    const hue = (d.params.hue ?? 0) / 360;
    const col = new THREE.Color().setHSL(hue, 0.8, 0.55);
    const dieMat = freshMat("#000000", {
      rough: 0.3,
      emissive: d.lit ? `#${col.getHexString()}` : "#000000",
    });
    dieMat.emissiveIntensity = d.lit ? 1.2 : 0.05;
    const die = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 1.8), dieMat);
    die.position.z = 2.4;
    g.add(die);
    g.add(pinX(sx * -30, sx * -11, 0, 1, 1, METAL()));
    g.add(pinX(sx * 11, sx * 30, 0, 1, 1, METAL()));
    for (const yy of [-24, 24]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 10), METAL());
      pin.position.set(0, yy, 1);
      g.add(pin);
    }
    const tag = labelPlane("WS2812", 14, 3.6, { fg: "#9aa2ab", size: 26 });
    tag.position.set(0, -4.6, 1.7);
    g.add(tag);
  },

  "neopixel-strip": (g, d, sx) => {
    g.add(roundedBox(58, 12, 2.6, 1.2, mat("#171a1f", { rough: 0.7 })));
    const hue = (d.params.hue ?? 0) / 360;
    const col = new THREE.Color().setHSL(hue, 0.8, 0.55);
    for (let i = 0; i < 8; i++) {
      const dieMat = freshMat("#000000", {
        rough: 0.3,
        emissive: d.lit ? `#${col.getHexString()}` : "#000000",
      });
      dieMat.emissiveIntensity = d.lit ? 1.15 : 0.05;
      const die = new THREE.Mesh(new THREE.BoxGeometry(5, 5.4, 1.6), dieMat);
      die.position.set(-24.5 + i * 7, 0, 2.2);
      g.add(die);
    }
    g.add(pinX(sx * -30, sx * -29, 0, 1, 1, METAL()));
    g.add(pinX(sx * 29, sx * 30, 0, 1, 1, METAL()));
    for (const yy of [-24, 24]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 12, 10), METAL());
      pin.position.set(0, yy, 1);
      g.add(pin);
    }
    const tag = labelPlane("8×5050", 16, 3.6, { fg: "#9aa2ab", size: 26 });
    tag.position.set(0, -4.2, 1.5);
    g.add(tag);
  },

  servo: (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -12, 0, 0, 1, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0, 1, METAL()));
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 10), METAL());
    top.position.set(0, -24, 1);
    g.add(top);
    // servo's moulded case and integrated mounting ears
    g.add(roundedBox(25, 27, 10, 2, mat("#263b70", { rough: 0.54 })));
    for (const ex of [-17, 17]) {
      const ear = roundedBox(12, 9, 7, 1.8, mat("#263b70", { rough: 0.54 }));
      ear.position.set(ex, 2, 0);
      g.add(ear);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.9, 16), RUBBER());
      hole.position.set(ex, 2, 3.9);
      g.add(hole);
      g.add(screwPhillips(ex, 2, 4.6, 1.55));
    }
    // case seam and rear three-conductor plug
    const seam = new THREE.Mesh(new THREE.BoxGeometry(23, 0.8, 0.45), mat("#111c35", { rough: 0.7 }));
    seam.position.set(0, 8.4, 5.05);
    g.add(seam);
    const plug = roundedBox(11, 5, 4, 0.8, PLASTIC_BLACK());
    plug.position.set(0, 15, -1.5);
    g.add(plug);
    for (const cx of [-3, 0, 3]) {
      const contact = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 3, 8), BRASS());
      contact.position.set(cx, 15, 2);
      g.add(contact);
    }
    const spline = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 3, 16),
      mat("#c6ccd4", { metal: 0.3, rough: 0.4 }),
    );
    spline.position.set(0, -9, 5.5);
    g.add(spline);
    // horn rotates with the angle parameter
    const ang = ((d.params.angle ?? 90) - 90) * (Math.PI / 180);
    const horn = new THREE.Group();
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 13, 1.4),
      mat("#d8dce2", { rough: 0.5 }),
    );
    arm.position.y = -6;
    horn.add(arm);
    horn.position.set(0, -9, 7);
    horn.rotation.z = ang;
    g.add(horn);
    const ledMat = freshMat("#22c55e", { rough: 0.3, emissive: d.lit ? "#22c55e" : "#062d16" });
    ledMat.emissiveIntensity = d.lit ? 1 : 0.1;
    const led = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), ledMat);
    led.position.set(8, 9, 4.7);
    g.add(led);
    const id = labelPlane("SERVO · 9g", 13, 3.5, { fg: "#e4eaf5", size: 23 });
    id.position.set(0, 11, 5.2);
    g.add(id);
    const tag = labelPlane(`${Math.round(d.params.angle ?? 90)}°`, 9, 4, { fg: "#9fb4e8", size: 30 });
    tag.position.set(-5, 8.4, 4.7);
    g.add(tag);
  },

  gearmotor: (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -14, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 14, sx * 30, 0, 0, 1.1, METAL()));
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 8, 18, 20),
      mat("#33507e", { rough: 0.55 }),
    );
    can.rotation.z = Math.PI / 2;
    can.position.x = -8;
    g.add(can);
    // motor barrel cooling ribs and rear end-cap
    for (const xx of [-14, -10, -6, -2]) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.05, 24), DARK_METAL());
      fin.rotation.z = Math.PI / 2;
      fin.position.set(xx, 0, 0);
      g.add(fin);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 2.2, 24), mat("#69727d", { metal: 0.55, rough: 0.42 }));
    cap.rotation.z = Math.PI / 2;
    cap.position.x = -18;
    g.add(cap);
    g.add(roundedBox(17, 17, 14, 2, mat("#353b43", { rough: 0.56 })));
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 2, 28), STEEL());
    flange.rotation.z = Math.PI / 2;
    flange.position.x = 9;
    g.add(flange);
    for (const [by, bz] of [[-5.8, -5.8], [5.8, -5.8], [-5.8, 5.8], [5.8, 5.8]] as const) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.9, 6), BRASS());
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(10.4, by, bz);
      g.add(bolt);
    }
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 8, 12),
      METAL(),
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 14;
    g.add(shaft);
    const tag = labelPlane(`${Math.round(d.params.ratio ?? 30)}:1`, 10, 4, { fg: "#cfd4da", size: 28 });
    tag.position.set(4, -6, 7.2);
    g.add(tag);
  },

  "motor-encoder": (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -12, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0, 1.1, METAL()));
    for (const yy of [-24, 24]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 10), METAL());
      pin.position.set(0, yy, 1);
      g.add(pin);
    }
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5, 7.5, 16, 20),
      mat("#33507e", { rough: 0.55 }),
    );
    can.rotation.z = Math.PI / 2;
    can.position.x = 6;
    g.add(can);
    g.add(roundedBox(13, 15, 12, 1.8, mat("#2b2f36", { rough: 0.6 })));
    // quadrature A/B phase dots glow while spinning
    const cols = ["#22c55e", "#ffd60a"];
    cols.forEach((c, i) => {
      const m = freshMat(c, { rough: 0.3, emissive: d.spin ? c : "#0a0a0a" });
      m.emissiveIntensity = d.spin ? (i === 0 ? 1 : 0.5) : 0.08;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), m);
      dot.position.set(-8 + i * 4.5, -4.5, 6.2);
      g.add(dot);
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 7, 12), METAL());
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 17;
    g.add(shaft);
    const tag = labelPlane("AB", 6, 3.6, { fg: "#9aa2ab", size: 26 });
    tag.position.set(-7, 3.5, 6.2);
    g.add(tag);
  },

  "ir-remote": (g, d, sx) => {
    g.add(pinX(sx * -30, sx * -14, 0, 0, 1.1, METAL()));
    g.add(pinX(sx * 14, sx * 30, 0, 0, 1.1, METAL()));
    g.add(roundedBox(20, 36, 7, 3, mat("#1b1e23", { rough: 0.6 })));
    const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.75, 10, 24), CHROME());
    emitterRing.position.set(0, -13, 4.9);
    g.add(emitterRing);
    const domeMat = freshMat("#6b21a8", { rough: 0.22, emissive: d.lit ? "#a855f7" : "#000000" });
    domeMat.emissiveIntensity = d.lit ? 1.1 : 0.1;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 14), domeMat);
    dome.scale.z = 0.58;
    dome.position.set(0, -13, 4.3);
    g.add(dome);
    // tactile 3×4 keypad with distinct function keys
    const keys = ["PWR", "MODE", "▲", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = (c - 1) * 5.7, y = -5 + r * 5.2;
      const key = roundedBox(4.7, 4.1, 1.7, 1.1, r === 0 && c === 0 ? mat("#b33b35", { rough: 0.5 }) : mat("#454b54", { rough: 0.62 }));
      key.position.set(x, y, 4.2);
      g.add(key);
      const legend = labelPlane(keys[r * 3 + c], 4, 2.4, { fg: "#eef1f4", size: 18 });
      legend.position.set(x, y, 5.2);
      g.add(legend);
    }
    const door = roundedBox(15, 5, 0.8, 1.2, mat("#292d33", { rough: 0.7 }));
    door.position.set(0, 15, 3.55);
    g.add(door);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(12, 0.45, 0.35), mat("#737b84", { rough: 0.7 }));
    seam.position.set(0, 12.4, 4.05);
    g.add(seam);
    const tag = labelPlane("IR · 38 kHz", 12, 3.4, { fg: "#cfd4da", size: 22 });
    tag.position.set(0, 17, 4.1);
    g.add(tag);
  },

  seg7: (g, d, sx) => {
    const pcb = roundedBox(34, 44, 2, 1.4, PCB_GREEN());
    pcb.position.z = -4.5;
    g.add(pcb);
    for (const [hx, hy] of [[-14, -19], [14, -19], [-14, 19], [14, 19]] as const) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.7, 14), mat("#141719", { rough: 0.85 }));
      hole.position.set(hx, hy, -3.1);
      g.add(hole);
    }
    g.add(roundedBox(26, 36, 7, 2, mat("#17191d", { rough: 0.58 })));
    const front = 3.7;
    // segment bars: a b c d e f g + dp (channel index)
    const bars: [number, number, number, number][] = [
      [-6.5, -14, 13, 3], // a
      [4.5, -7.5, 3, 11], // b
      [4.5, 6.5, 3, 11], // c
      [-6.5, 12.5, 13, 3], // d
      [-7.5, 6.5, 3, 11], // e
      [-7.5, -7.5, 3, 11], // f
      [-6.5, -1, 13, 3], // g
    ];
    bars.forEach(([x, y, w, h], i) => {
      const on = d.chans?.[i];
      const m = freshMat(on ? "#ff4d4f" : "#3a1a1c", {
        rough: 0.4,
        emissive: on ? "#ff4d4f" : "#000000",
      });
      m.emissiveIntensity = on ? 1 : 0;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1), m);
      bar.position.set(x, y, front);
      g.add(bar);
    });
    {
      const on = d.chans?.[7];
      const m = freshMat(on ? "#ff4d4f" : "#3a1a1c", {
        rough: 0.4,
        emissive: on ? "#ff4d4f" : "#000000",
      });
      m.emissiveIntensity = on ? 1 : 0;
      const dp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), m);
      dp.scale.z = 0.5;
      dp.position.set(9, 13, front);
      g.add(dp);
    }
    // side terminals + top/bottom rows (matches terminalPos)
    g.add(pinX(sx * -30, sx * -13, 0, 1, 1, METAL()));
    g.add(pinX(sx * 13, sx * 30, 0, 1, 1, METAL()));
    for (const x of [-18, -6, 6, 18]) {
      for (const yy of [-25, 25]) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 12, 10), METAL());
        pin.position.set(x, yy, 1);
        g.add(pin);
      }
    }
    const tag = labelPlane("CC", 6, 3.4, { fg: "#9aa2ab", size: 26 });
    tag.position.set(0, 16.5, front);
    g.add(tag);
  },

  "lcd16x2": (g, d, sx) => {
    g.add(roundedBox(58, 34, 5, 2, mat("#1e4d3a", { rough: 0.7 })));
    const front = 2.7;
    const screenMat = freshMat(d.lit ? "#9ef01a" : "#2c4a24", {
      rough: 0.35,
      emissive: d.lit ? "#7fd400" : "#000000",
    });
    screenMat.emissiveIntensity = d.lit ? 0.7 : 0;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(46, 20, 1.2), screenMat);
    screen.position.set(0, -3, front + 0.6);
    g.add(screen);
    const l1 = d.text?.[0] || "HD44780";
    const l2 = d.text?.[1] || "16x2 LCD";
    const t1 = labelPlane(l1.slice(0, 16), 42, 6, {
      fg: d.lit ? "#0b3d0b" : "#4a6b3f",
      size: 44,
    });
    t1.position.set(0, -6.5, front + 1.4);
    g.add(t1);
    const t2 = labelPlane(l2.slice(0, 16), 42, 6, {
      fg: d.lit ? "#0b3d0b" : "#4a6b3f",
      size: 44,
    });
    t2.position.set(0, 1.5, front + 1.4);
    g.add(t2);
    //16 pins: sides + top7 + bottom7
    g.add(pinX(sx * -30, sx * -29, 0, 1, 1, METAL()));
    g.add(pinX(sx * 29, sx * 30, 0, 1, 1, METAL()));
    for (const x of [-18, -12, -6, 0, 6, 12, 18]) {
      for (const yy of [-25, 25]) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 10, 8), METAL());
        pin.position.set(x, yy, 1);
        g.add(pin);
      }
    }
    const tag = labelPlane("LCD1602", 20, 4, { fg: "#7dd3a0", size: 30 });
    tag.position.set(0, 13.5, front);
    g.add(tag);
  },

  // ---- §10 connectors ----
  "header-8": (g, _d, sx) => {
    g.add(roundedBox(56, 26, 8, 2.5, mat("#2c313a", { rough: 0.75 })));
    const top = labelPlane("1x8", 14, 5, { fg: "#aab2bd", size: 34 });
    top.position.set(0, 0, 4.9);
    g.add(top);
    for (let i = 0; i < 8; i++) {
      const p = pinLocal("header-8", i);
      if (!p) continue;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 20, 10), METAL());
      pin.position.set(p.x * sx, p.y > 0 ? 21 : -21, 1);
      g.add(pin);
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.2, 1.4, 12),
        mat("#14171c", { rough: 0.9 }),
      );
      hole.position.set(p.x * sx, p.y > 0 ? 12.6 : -12.6, 1);
      g.add(hole);
    }
  },
  "usb-a": (g, _d, sx) => {
    g.add(roundedBox(40, 24, 10, 2, mat("#c7ccd3", { rough: 0.35, metal: 0.85 })));
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 3), mat("#20242a", { rough: 0.8 }));
    tongue.position.set(0, 1, 5.9);
    g.add(tongue);
    for (const x of [-9, -3, 3, 9]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(2, 8, 0.8), mat("#d9a441", { rough: 0.4, metal: 0.6 }));
      c.position.set(x * sx, 1, 7);
      g.add(c);
    }
    for (let i = 0; i < 4; i++) {
      const p = pinLocal("usb-a", i);
      if (!p) continue;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 20, 10), METAL());
      pin.position.set(p.x * sx, 21, 1);
      g.add(pin);
    }
  },
  jumper: (g, _d, sx) => {
    g.add(roundedBox(24, 17, 8, 2.5, mat("#c23b3b", { rough: 0.55 })));
    g.add(pinX(sx * -12, sx * -30, 0, 0.5, 1.1, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0.5, 1.1, METAL()));
    const shine = new THREE.Mesh(new THREE.BoxGeometry(18, 4, 0.6), mat("#e07a7a", { rough: 0.4 }));
    shine.position.set(0, -4, 5);
    g.add(shine);
  },
  // ---- §11 logic: DIP-style modules with real pin studs ----
  "and-gate": (g, _d, sx) => logicModel(g, "and-gate", "AND", 3, sx, "#e8eaed"),
  "or-gate": (g, _d, sx) => logicModel(g, "or-gate", "OR", 3, sx, "#e8eaed"),
  "xor-gate": (g, _d, sx) => logicModel(g, "xor-gate", "XOR", 3, sx, "#e8eaed"),
  "nand-gate": (g, _d, sx) => logicModel(g, "nand-gate", "NAND", 3, sx, "#e8eaed"),
  "nor-gate": (g, _d, sx) => logicModel(g, "nor-gate", "NOR", 3, sx, "#e8eaed"),
  "not-gate": (g, _d, sx) => logicModel(g, "not-gate", "INV", 2, sx, "#e8eaed"),
  schmitt: (g, _d, sx) => logicModel(g, "schmitt", "SCH", 2, sx, "#e8eaed"),
  adder: (g, _d, sx) => logicModel(g, "adder", "HA", 4, sx, "#17191d", "#e8eaed"),
  decoder: (g, _d, sx) => logicModel(g, "decoder", "BCD7", 11, sx, "#17191d", "#e8eaed"),
  "jk-ff": (g, _d, sx) => logicModel(g, "jk-ff", "JK", 5, sx, "#17191d", "#e8eaed"),
  "d-ff": (g, _d, sx) => logicModel(g, "d-ff", "D", 4, sx, "#17191d", "#e8eaed"),
  "sr-latch": (g, _d, sx) => logicModel(g, "sr-latch", "SR", 4, sx, "#17191d", "#e8eaed"),
  counter: (g, _d, sx) => logicModel(g, "counter", "CTR", 6, sx, "#17191d", "#e8eaed"),
  "shift-reg": (g, _d, sx) => logicModel(g, "shift-reg", "SHF", 6, sx, "#17191d", "#e8eaed"),
  johnson: (g, _d, sx) => logicModel(g, "johnson", "JON", 5, sx, "#17191d", "#e8eaed"),
  // ---- §5 breadboards: real hole grid via top-face texture ----
  "breadboard-full": (g, d) => bbModel(g, d.type, 30, true),
  "breadboard-half": (g, d) => bbModel(g, d.type, 15, true),
  "breadboard-mini": (g, d) => bbModel(g, d.type, 15, false),

  // =====================================================================
  // P7 professional redesign — industrial control gear (Delta/TIA class)
  // Every terminal lands exactly on terminalPos (±30,0 · rows y=±31).
  // =====================================================================

  // ---- compact PLC (Delta DVP-40ES2 class): housing, LED column, ----
  // ---- terminal strips top/bottom, side power studs, DIN foot     ----
  plc: (g, d, sx) => {
    const body = roundedBox(56, 56, 15, 2.5, PLASTIC_GREY());
    g.add(body);
    const front = 8.2; // d/2 + bevel
    // parting line between the two housing halves
    const seam = new THREE.Mesh(new THREE.BoxGeometry(54, 0.9, 0.5), mat("#7d848c", { rough: 0.6 }));
    seam.position.set(0, 15, front + 0.1);
    g.add(seam);
    // front identification plate
    const plate = labelPlane("DVP-40ES2\nPROGRAMMABLE CONTROLLER", 40, 12, {
      bg: "#eceff2",
      fg: "#14171c",
      size: 34,
    });
    plate.position.set(0, -12, front + 0.2);
    g.add(plate);
    // status LED column
    const runOn = d.energized;
    const runMat = freshMat(runOn ? "#2fd08a" : "#0d3a24", {
      rough: 0.3,
      emissive: runOn ? "#3af0a0" : "#000000",
    });
    runMat.emissiveIntensity = runOn ? 1.4 : 0;
    const run = pinZ(-21, -2, front, front + 1.5, 1.8, runMat);
    g.add(run);
    const pwrMat = freshMat("#2fd08a", { rough: 0.3, emissive: "#3af0a0" });
    pwrMat.emissiveIntensity = 1.1;
    g.add(pinZ(-21, 4, front, front + 1.5, 1.8, pwrMat));
    const errMat = freshMat(d.lit ? "#e2483c" : "#4a1512", {
      rough: 0.3,
      emissive: d.lit ? "#ff5a4c" : "#000000",
    });
    errMat.emissiveIntensity = d.lit ? 1.2 : 0;
    g.add(pinZ(-21, 10, front, front + 1.5, 1.8, errMat));
    for (const [lx, ly, on] of [
      [-14, -2, false],
      [-14, 4, runOn],
      [-14, 10, false],
      [-8, -2, false],
      [-8, 4, runOn],
      [-8, 10, false],
    ] as const) {
      const m = freshMat(on ? "#2fd08a" : "#123524", {
        rough: 0.3,
        emissive: on ? "#3af0a0" : "#000000",
      });
      m.emissiveIntensity = on ? 1 : 0;
      g.add(pinZ(lx, ly, front, front + 1.2, 1.2, m));
    }
    // RS-232 service port
    const port = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 1.6), mat("#0e1013", { rough: 0.8 }));
    port.position.set(16, 12, front + 0.4);
    g.add(port);
    const portTag = labelPlane("RS-232", 12, 3.4, { fg: "#8b929b", size: 26 });
    portTag.position.set(16, 17.4, front + 0.3);
    g.add(portTag);
    // ventilation on the upper face
    g.add(vents(16, -20, front + 0.1, 20, 7, 3));
    // top terminal strip: I0.0–I0.3 at y=-31 (x=-18,-6,6,18)
    const stripT = roundedBox(52, 9, 12, 1.4, PLASTIC_DARK());
    stripT.position.set(0, -30.6, 0.4);
    g.add(stripT);
    for (const [i, x] of [-18, -6, 6, 18].entries()) {
      g.add(termPort(x, -31, 6.4, `I0.${i}`));
    }
    // bottom terminal strip: Q0.0–Q0.3
    const stripB = roundedBox(52, 9, 12, 1.4, PLASTIC_DARK());
    stripB.position.set(0, 30.6, 0.4);
    g.add(stripB);
    for (const [i, x] of [-18, -6, 6, 18].entries()) {
      g.add(termPort(x, 31, 6.4, `Q0.${i}`, -5.4));
    }
    // side power studs L+ / M (t0, t1)
    g.add(pinX(sx * -26, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 26, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
    const lTag = labelPlane("L+", 7, 4, { fg: "#e8eaed", size: 30 });
    lTag.position.set(sx * -22, -6, front + 0.2);
    g.add(lTag);
    const mTag = labelPlane("M", 7, 4, { fg: "#e8eaed", size: 30 });
    mTag.position.set(sx * 22, -6, front + 0.2);
    g.add(mTag);
    // DIN-rail foot on the back
    g.add(dinClip(0, 18, -8.4));
    g.add(dinClip(0, -18, -8.4));
  },

  // ---- frequency inverter: keypad, display, vents, heat-sink fins ----
  vfd: (g, d, sx) => {
    g.add(roundedBox(54, 56, 16, 3, PLASTIC_TECH()));
    const front = 8.7;
    // upper dark keypad panel
    const panel = roundedBox(44, 34, 2.2, 2, PLASTIC_BLACK());
    panel.position.set(0, -6, front - 0.6);
    g.add(panel);
    // digital frequency display
    const dispBezel = roundedBox(34, 13, 1.6, 1.4, mat("#07130d", { rough: 0.7 }));
    dispBezel.position.set(0, -14, front + 0.9);
    g.add(dispBezel);
    const disp = labelPlane("50.0 Hz", 30, 9, { bg: "#0b2a1c", fg: "#7dffb0", size: 44 });
    disp.position.set(0, -14, front + 2.5);
    g.add(disp);
    // keypad buttons
    const btn = (x: number, y: number, color: string, emissive?: string) => {
      const m = freshMat(color, { rough: 0.45, emissive: emissive ?? "#000000" });
      if (emissive) m.emissiveIntensity = 0.7;
      const b = roundedBox(11, 7, 2.4, 1.6, m);
      b.position.set(x, y, front + 0.4);
      g.add(b);
    };
    btn(-15, 0, d.energized ? "#1f9d55" : "#17472c", d.energized ? "#2fd08a" : undefined);
    btn(0, 0, "#b3352c");
    btn(15, 0, "#3a3f46");
    btn(-15, 9, "#3a3f46");
    btn(0, 9, "#3a3f46");
    btn(15, 9, "#3a3f46");
    // printed key legends, on the key faces
    for (const [tx, ty, txt] of [
      [-15, 0, "RUN"],
      [0, 0, "STOP"],
      [15, 0, "MODE"],
      [-15, 9, "▲"],
      [0, 9, "▼"],
      [15, 9, "ENT"],
    ] as const) {
      const key = labelPlane(txt, 9, 4.4, { fg: "#e8eaed", size: 28 });
      key.position.set(tx, ty, front + 2.4);
      g.add(key);
    }
    // model identification
    const idTag = labelPlane("VFD-M · 0.4 kW", 26, 5, { fg: "#22252a", size: 28 });
    idTag.position.set(9, 23, front + 0.2);
    g.add(idTag);
    // ventilation slots (bottom-left, clear of the id tag)
    g.add(vents(-15, 23, front + 0.1, 12, 5, 3));
    // heat-sink fin block below the housing (behind the terminal strip)
    const hs = heatSink(46, 10, 7, 9, STEEL());
    hs.position.set(0, 33, -4);
    hs.rotation.x = Math.PI / 2 + Math.PI; // fins point back/down
    g.add(hs);
    // terminal strips: L,N top (y=-31) · DI1,COM bottom (y=+31)
    const stripT = roundedBox(44, 9, 12, 1.4, PLASTIC_DARK());
    stripT.position.set(0, -30.6, 0.4);
    g.add(stripT);
    g.add(termPort(-18, -31, 6.4, "L"));
    g.add(termPort(18, -31, 6.4, "N"));
    const stripB = roundedBox(44, 9, 12, 1.4, PLASTIC_DARK());
    stripB.position.set(0, 30.6, 0.4);
    g.add(stripB);
    g.add(termPort(-18, 31, 6.4, "DI1", -5.4));
    g.add(termPort(18, 31, 6.4, "COM", -5.4));
    // motor output studs U / W (t0, t1)
    g.add(pinX(sx * -25, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 25, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
    const uTag = labelPlane("U", 7, 4, { fg: "#e8eaed", size: 30 });
    uTag.position.set(sx * -22, -6.5, front + 0.2);
    g.add(uTag);
    const wTag = labelPlane("W", 7, 4, { fg: "#e8eaed", size: 30 });
    wTag.position.set(sx * 22, -6.5, front + 0.2);
    g.add(wTag);
    g.add(dinClip(0, 24, -8.9));
  },

  // ---- industrial control relay in plug-in socket: clear cover, ----
  // ---- visible coil + contacts, screw terminal base             ----
  relay: (g, d, sx) => {
    // socket base
    g.add(roundedBox(40, 44, 11, 2, PLASTIC_DARK()));
    const front = 6.2;
    // socket screw terminals at the exact wire coords (±30, 0)
    g.add(pinX(sx * -19, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 19, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
    // A1 / A2 markings on the base
    const a1 = labelPlane("A1", 8, 4.6, { fg: "#e8eaed", size: 30 });
    a1.position.set(sx * -14, -14, front + 0.2);
    g.add(a1);
    const a2 = labelPlane("A2", 8, 4.6, { fg: "#e8eaed", size: 30 });
    a2.position.set(sx * 14, -14, front + 0.2);
    g.add(a2);
    const baseTag = labelPlane("SOCKET", 18, 4, { fg: "#9aa2ab", size: 26 });
    baseTag.position.set(0, 17, front + 0.2);
    g.add(baseTag);
    // clear relay cover with internals
    const coverMat = new THREE.MeshStandardMaterial({
      color: "#dbe6ee",
      transparent: true,
      opacity: 0.3,
      roughness: 0.1,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    const cover = roundedBox(30, 32, 15, 1.5, coverMat);
    cover.position.set(0, -2, front + 6.4);
    g.add(cover);
    // copper coil (horizontal cylinder) + laminated core
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 16, 20), COPPER());
    coil.rotation.z = Math.PI / 2;
    coil.position.set(0, 2, front + 6);
    g.add(coil);
    for (const cx of [-6, -3, 0, 3, 6]) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(5.7, 5.7, 0.8, 20), mat("#8a4a1c", { metal: 0.7, rough: 0.5 }));
      rib.rotation.z = Math.PI / 2;
      rib.position.set(cx, 2, front + 6);
      g.add(rib);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 20, 14), STEEL());
    core.rotation.z = Math.PI / 2;
    core.position.set(0, 2, front + 6);
    g.add(core);
    // armature + contact stack
    const arm = new THREE.Mesh(new THREE.BoxGeometry(18, 3, 1.4), STEEL());
    arm.position.set(0, -7, front + 6);
    g.add(arm);
    for (const [cx, cy] of [[-6, -11], [0, -11], [6, -11]] as const) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7, 0.9), BRASS());
      leaf.position.set(cx, cy, front + 6);
      g.add(leaf);
    }
    // relay face label on the cover
    const face = labelPlane("RELAY\n24VDC · 8A", 24, 10, {
      bg: "#f2f4f6",
      fg: "#14171c",
      size: 36,
    });
    face.position.set(0, -8, front + 15.1);
    g.add(face);
    // coil energised indicator LED
    const ledMat = freshMat(d.energized ? "#e2483c" : "#4a1512", {
      rough: 0.3,
      emissive: d.energized ? "#ff5a4c" : "#000000",
    });
    ledMat.emissiveIntensity = d.energized ? 1.3 : 0;
    g.add(pinZ(sx * 12, 13, front + 1, front + 2.6, 1.6, ledMat));
  },

  // ---- control transformer: laminated EI core, copper winding, ----
  // ---- mounting feet, H1/H2 screw terminals                    ----
  "transformer-1p": (g, _d, sx) => {
    // laminated core frame (three legs + yokes with lamination stripes)
    const coreMat = STEEL();
    for (const dz of [-3, -1.5, 0, 1.5, 3]) {
      const shade = mat(dz % 3 === 0 ? "#9aa2ab" : "#848c94", { metal: 0.88, rough: 0.4 });
      const legL = new THREE.Mesh(new THREE.BoxGeometry(8, 36, 3.4), dz === 0 ? coreMat : shade);
      legL.position.set(-15, 0, dz);
      g.add(legL);
      const legR = legL.clone();
      legR.position.x = 15;
      g.add(legR);
      const yokeT = new THREE.Mesh(new THREE.BoxGeometry(38, 7, 3.4), dz === 0 ? coreMat : shade);
      yokeT.position.set(0, -14.5, dz);
      g.add(yokeT);
      const yokeB = yokeT.clone();
      yokeB.position.y = 14.5;
      g.add(yokeB);
    }
    // bobbin + copper winding between the legs
    const bobbin = roundedBox(13, 17, 7.5, 1.6, mat("#3a2a1c", { rough: 0.7 }));
    bobbin.position.set(0, 0, 0);
    g.add(bobbin);
    const windingMat = mat("#d38a4b", { metal: 0.68, rough: 0.34 });
    const wind = new THREE.Mesh(new THREE.BoxGeometry(19, 24, 11.6), windingMat);
    g.add(wind);
    // individually visible copper turns across the viewer-facing winding face
    for (const wx of [-6, -3, 0, 3, 6]) {
      const turn = new THREE.Mesh(new THREE.BoxGeometry(1.25, 21, 0.9), mat("#e2a064", { metal: 0.62, rough: 0.32 }));
      turn.position.set(wx, 0, 6.35);
      g.add(turn);
    }
    // insulating separators between the winding layers
    for (const wy of [-8, -4, 0, 4, 8]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(17.8, 1.1, 12.2), mat("#734522", { metal: 0.46, rough: 0.54 }));
      rib.position.set(0, wy, 0);
      g.add(rib);
    }
    // mounting feet with holes
    for (const fx of [-19, 19]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 12), coreMat);
      foot.position.set(fx, 21, -1);
      g.add(foot);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 13, 12), mat("#0c0d0f", { rough: 0.85 }));
      hole.position.set(fx, 21, -1);
      g.add(hole);
    }
    // H1 / H2 screw terminals at the exact wire coords (±30, 0)
    g.add(pinX(sx * -22, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 22, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
    const h1 = labelPlane("H1", 9, 5, { bg: "#eee8dc", fg: "#29251f", size: 30 });
    h1.position.set(sx * -15, -7, 6.8);
    g.add(h1);
    const h2 = labelPlane("H2", 9, 5, { bg: "#eee8dc", fg: "#29251f", size: 30 });
    h2.position.set(sx * 15, -7, 6.8);
    g.add(h2);
    const rating = labelPlane("PRI 230V · SEC 24V · 60VA", 34, 5.5, { bg: "#eee8dc", fg: "#22252a", size: 28 });
    rating.position.set(0, 11, 7.7);
    g.add(rating);
  },

  // ---- industrial rotary selector: chrome bezel, knurled knob, ----
  // ---- position markings, contact block behind                ----
  selector: (g, _d, sx) => {
    // contact block behind the plate
    g.add(roundedBox(26, 30, 12, 2, PLASTIC_DARK()));
    // front plate
    const plate = roundedBox(42, 42, 7, 3.5, PLASTIC_GREY());
    plate.position.z = 5;
    g.add(plate);
    const plateFace = labelPlane("HAND    OFF    AUTO", 34, 5, { fg: "#22252a", size: 28 });
    plateFace.position.set(0, 13, 9.6);
    g.add(plateFace);
    const markTop = labelPlane("1", 6, 5, { fg: "#22252a", size: 34 });
    markTop.position.set(0, -14, 9.6);
    g.add(markTop);
    // chrome bezel ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(12.5, 1.7, 12, 40), CHROME());
    ring.position.set(0, -2, 9.2);
    g.add(ring);
    // knurled knob with pointer
    const knob = knurl(9.5, 7, 22, PLASTIC_BLACK());
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0, -2, 11.5);
    g.add(knob);
    const pointer = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13, 1.6), mat("#e8eaed", { rough: 0.4 }));
    pointer.position.set(0, -8, 14.6);
    g.add(pointer);
    g.add(screwPhillips(0, -2, 15, 2.4));
    // screws on the plate corners
    g.add(screwPhillips(sx * -16, 17, 8.9, 2.2));
    g.add(screwPhillips(sx * 16, 17, 8.9, 2.2));
    // contact terminals at the exact wire coords (±30, 0)
    g.add(pinX(sx * -12, sx * -30, 0, 0, 1.7, METAL()));
    g.add(pinX(sx * 12, sx * 30, 0, 0, 1.7, METAL()));
    g.add(stud(sx * -30, 0));
    g.add(stud(sx * 30, 0));
  },

  // ---- panel potentiometer: metal can, hex nut, knurled shaft ----
  potentiometer: (g, _d, sx) => {
    // rear can
    const can = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 10, 26), STEEL());
    can.rotation.x = Math.PI / 2;
    can.position.z = -2;
    g.add(can);
    // front bushing + hex mounting nut + washer
    const bush = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 5, 22), STEEL());
    bush.rotation.x = Math.PI / 2;
    bush.position.z = 4.5;
    g.add(bush);
    const washer = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.2, 26), CHROME());
    washer.rotation.x = Math.PI / 2;
    washer.position.z = 7.2;
    g.add(washer);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 2.6, 6), CHROME());
    nut.rotation.x = Math.PI / 2;
    nut.position.z = 8.8;
    g.add(nut);
    // knurled shaft knob
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 7, 16), CHROME());
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 13;
    g.add(shaft);
    const grip = knurl(5.6, 6.5, 20, PLASTIC_BLACK());
    grip.rotation.x = Math.PI / 2;
    grip.position.z = 17.5;
    g.add(grip);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1, 22), mat("#3a3f46", { rough: 0.5 }));
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 21.2;
    g.add(cap);
    const tag = labelPlane("10kΩ", 10, 3.6, { fg: "#22252a", size: 30 });
    tag.position.set(0, -9.6, 3.4);
    g.add(tag);
    // solder lugs → leads to the exact wire coords (±30, 0)
    for (const sgn of [-1, 1]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 1.4), BRASS());
      lug.position.set(sgn * 11, 8, -2);
      g.add(lug);
    }
    g.add(pinX(sx * -11, sx * -30, 4, 0, 1.4, METAL()));
    g.add(pinX(sx * 11, sx * 30, 4, 0, 1.4, METAL()));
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
/** shared breadboard body + textured top face */
function bbModel(g: THREE.Group, type: string, rows: number, rails: boolean): void {
  const pitch = BB_PITCH;
  const worldW = (rows - 1) * pitch + 14;
  const worldH = rails ? 88 : 60;
  g.add(roundedBox(worldW, worldH, 4, 2.5, mat("#f2efe6", { rough: 0.85 })));
  const tex = breadboardTexture(type);
  if (tex) {
    const face = new THREE.Mesh(
      // DoubleSide: syncCam's y-down camera inverts winding (see labelPlane)
      new THREE.PlaneGeometry(worldW - 3, worldH - 3),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }),
    );
    face.position.z = 2.78;
    g.add(face);
  }
  // underside skirt (pokes below the bevelled body)
  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(worldW - 2, worldH - 2, 1.4),
    mat("#d9d4c8", { rough: 0.9 }),
  );
  skirt.position.z = -2.9;
  g.add(skirt);
}

/** top-surface texture for breadboards: holes, numbers, rails (needs DOM) */
function breadboardTexture(type: string): THREE.Texture | null {
  if (typeof document === "undefined") return null; // headless tests
  const rows = bbRows(type);
  const rails = bbRails(type);
  const pitch = BB_PITCH;
  const worldW = (rows - 1) * pitch + 14;
  const worldH = rails ? 88 : 60;
  const px = 5;
  const cv = document.createElement("canvas");
  cv.width = Math.round(worldW * px);
  cv.height = Math.round(worldH * px);
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  const X = (wx: number) => (wx + worldW / 2) * px;
  const Y = (wy: number) => (wy + worldH / 2) * px;
  ctx.fillStyle = "#f2efe6";
  ctx.fillRect(0, 0, cv.width, cv.height);
  // centre channel
  ctx.fillStyle = "#ddd8cb";
  ctx.fillRect(X(-worldW / 2 + 4), Y(-2.4), (worldW - 8) * px, 4.8 * px);
  // signal holes
  const hole = (wx: number, wy: number, r: number) => {
    ctx.beginPath();
    ctx.arc(X(wx), Y(wy), r * px, 0, Math.PI * 2);
    ctx.fillStyle = "#3f454d";
    ctx.fill();
    ctx.strokeStyle = "#a8a193";
    ctx.lineWidth = 0.5 * px;
    ctx.stroke();
  };
  const xAt = (r: number) => (r - (rows - 1) / 2) * pitch;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 5; c++) hole(xAt(r), -24.5 + c * pitch, 1.7);
    for (let c = 0; c < 5; c++) hole(xAt(r), 2.5 + c * pitch, 1.7);
  }
  // row numbers
  ctx.fillStyle = "#7a7466";
  ctx.font = `${2.8 * px}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < rows; r++) ctx.fillText(String(r + 1), X(xAt(r)), Y(29.6));
  // column letters
  const letters = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
  letters.forEach((L, i) => {
    const wy = i < 5 ? -24.5 + i * pitch : 2.5 + (i - 5) * pitch;
    ctx.fillText(L, X(-(worldW / 2) + 3), Y(wy));
  });
  if (rails) {
    const stripe = (wy: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 * px;
      ctx.beginPath();
      ctx.moveTo(X(-worldW / 2 + 3), Y(wy));
      ctx.lineTo(X(worldW / 2 - 3), Y(wy));
      ctx.stroke();
    };
    stripe(-33, "#d84b4b");
    stripe(-38.5, "#4b6fd8");
    stripe(38.5, "#d84b4b");
    stripe(33, "#4b6fd8");
    for (let r = 0; r < rows; r++) {
      hole(xAt(r), -33, 1.5);
      hole(xAt(r), -38.5, 1.5);
      hole(xAt(r), 38.5, 1.5);
      hole(xAt(r), 33, 1.5);
    }
    ctx.fillStyle = "#d84b4b";
    ctx.fillText("+", X(-(worldW / 2) + 8), Y(-30.6));
    ctx.fillStyle = "#4b6fd8";
    ctx.fillText("\u2212", X(-(worldW / 2) + 8), Y(-41));
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  // our GL world is y-down (see labelPlane): default flipY draws text upside down
  tex.flipY = false;
  return tex;
}

/**
 * §11 logic module: package body + label + metal studs at the shared
 * pins.ts positions (side studs along X, top/bottom rows along Y).
 */
function logicModel(
  g: THREE.Group,
  type: string,
  label: string,
  n: number,
  sx: number,
  bodyColor: string,
  labelFg = "#14171c",
): void {
  const custom = pinLocal(type, 0) !== null;
  const tall = n > 4 || (pinLocal(type, n - 1)?.y ?? 0) !== 0;
  const w = custom || tall ? 24 : 26;
  const h = tall ? 34 : 22;
  g.add(roundedBox(w, h, 7, 2, mat(bodyColor, { rough: 0.6 })));
  const front = 4.35; // clear the roundedBox bevel (d/2 +0.7 =4.2)
  const tag = labelPlane(label, Math.min(16, w - 6), 6, { fg: labelFg, size: 34 });
  tag.position.set(0, tall ? 0 : 0, front);
  g.add(tag);
  // pin-1 dot
  const dot = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), mat("#8a919b", { rough: 0.5 }));
  dot.scale.z = 0.4;
  dot.position.set(-w / 2 + 4, -(h / 2 - 4), front); // top-left = pin 1 (y+ is screen-down)
  g.add(dot);
  for (let t = 0; t < n; t++) {
    const p = pinLocal(type, t) ?? { x: t === 0 ? -30 : 30, y: 0 };
    const x = p.x * sx;
    if (Math.abs(p.y) < 1) {
      const from = p.x < 0 ? -w / 2 : w / 2;
      g.add(pinX(sx * from, x, 0, 0.5, 1.1, METAL()));
    } else {
      const len = Math.abs(p.y) - (h / 2 - 3);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, len + 3, 10), METAL());
      pin.position.set(x, p.y > 0 ? (h / 2 - 3 + len) / 2 + 1.5 : -(h / 2 - 3 + len) / 2 - 1.5, 0.5);
      g.add(pin);
    }
  }
}

export function buildDeviceGroup(d: GlDevice): THREE.Group {
  const model = models[d.type];
  const g = new THREE.Group();
  if (model) model(g, d, d.flip ? -1 : 1);
  g.position.set(d.x, d.y, DEVICE_Z);
  g.rotation.z = ((d.rot ?? 0) * Math.PI) / 180;
  return g;
}
