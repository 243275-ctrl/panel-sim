/**
 * art3d factory toolkit — shared geometry/material helpers for procedural
 * component models (§14: real form-factors, materials, labels — never
 * placeholder boxes). Pure three.js, no React, no solver imports.
 *
 * Coordinates: local art space matches the SVG pictorial system — origin at
 * the device anchor point, x right, y down, z toward the viewer. Callers bake
 * flip into X positions (sx) and apply rotation about the origin, mirroring
 * `terminalPos` exactly.
 */
import * as THREE from "three";

const matCache = new Map<string, THREE.MeshStandardMaterial>();

/** cached static material (survives rebuilds — never disposed) */
export function mat(
  color: string,
  opts: { metal?: number; rough?: number } = {},
): THREE.MeshStandardMaterial {
  const key = `${color}|${opts.metal ?? 0}|${opts.rough ?? 0.6}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      metalness: opts.metal ?? 0,
      roughness: opts.rough ?? 0.6,
      side: THREE.DoubleSide,
    });
    m.userData.cached = true;
    matCache.set(key, m);
  }
  return m;
}

/** fresh material for stateful parts (emissive lamps, pressed plungers…) */
export function freshMat(
  color: string,
  opts: { metal?: number; rough?: number; emissive?: string } = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metal ?? 0,
    roughness: opts.rough ?? 0.6,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(opts.emissive ?? "#000000"),
    emissiveIntensity: opts.emissive ? 1 : 0,
  });
}

// PBR environment (DeviceGL RoomEnvironment) supports true metalness
export const METAL = () => mat("#c9d0d7", { metal: 0.85, rough: 0.32 });
export const DARK_METAL = () => mat("#8b929b", { metal: 0.8, rough: 0.42 });

// ---- professional industrial material palette (redesign) ----
export const PLASTIC_WHITE = () => mat("#eae8e3", { rough: 0.52 });
export const PLASTIC_GREY = () => mat("#c3c9cf", { rough: 0.5 });
export const PLASTIC_TECH = () => mat("#9aa2ab", { rough: 0.55 });
export const PLASTIC_DARK = () => mat("#25282d", { rough: 0.52 });
export const PLASTIC_BLACK = () => mat("#14161a", { rough: 0.58 });
export const RUBBER = () => mat("#1b1d21", { rough: 0.92 });
export const STEEL = () => mat("#aab2ba", { metal: 0.9, rough: 0.36 });
export const CHROME = () => mat("#e6eaee", { metal: 0.95, rough: 0.14 });
export const COPPER = () => mat("#c9752f", { metal: 0.85, rough: 0.36 });
export const BRASS = () => mat("#d9a741", { metal: 0.85, rough: 0.32 });
export const GOLD = () => mat("#e8c65a", { metal: 0.9, rough: 0.26 });
export const PCB_GREEN = () => mat("#1f6b3a", { rough: 0.62 });
export const PCB_BLUE = () => mat("#1a5f9e", { rough: 0.6 });

/** cylinder along Y, centred */
export function cyl(
  r: number,
  h: number,
  material: THREE.Material,
  seg = 20,
): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), material);
}

/** cylinder spanning x0..x1 at (y, z) */
export function pinX(
  x0: number,
  x1: number,
  y: number,
  z: number,
  r: number,
  material: THREE.Material,
): THREE.Mesh {
  const len = Math.abs(x1 - x0);
  const m = cyl(r, len, material, 14);
  m.rotation.z = Math.PI / 2;
  m.position.set((x0 + x1) / 2, y, z);
  return m;
}

/** cylinder spanning z0..z1 at (x, y) — faces the viewer */
export function pinZ(
  x: number,
  y: number,
  z0: number,
  z1: number,
  r: number,
  material: THREE.Material,
): THREE.Mesh {
  const m = cyl(r, Math.abs(z1 - z0), material, 18);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, (z0 + z1) / 2);
  return m;
}

/** rounded, bevelled box centred at (x, y, z) */
export function roundedBox(
  w: number,
  h: number,
  d: number,
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const s = new THREE.Shape();
  const r = Math.min(radius, w / 2, h / 2);
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: Math.min(0.7, d / 4),
    bevelSize: 0.7,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -d / 2);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

/** panel screw: head + slot, facing the viewer */
export function screw(x: number, y: number, z: number, r = 2.6): THREE.Group {
  const g = new THREE.Group();
  g.add(pinZ(x, y, z, z + 1.8, r, METAL()));
  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(r * 1.5, 0.7, 0.6),
    mat("#3c4148", { rough: 0.5 }),
  );
  slot.position.set(x, y, z + 1.9);
  g.add(slot);
  return g;
}

/** terminal stud where a wire lands (matches terminalPos ±30, 0) */
export function stud(x: number, y: number): THREE.Group {
  const g = new THREE.Group();
  g.add(pinZ(x, y, -1, 3.4, 3.1, METAL()));
  const washer = pinZ(x, y, -1.6, -0.6, 4.6, DARK_METAL());
  g.add(washer);
  return g;
}

/** crisp text label on a plane facing the viewer (canvas texture) */
export function labelPlane(
  text: string,
  w: number,
  h: number,
  opts: { fg?: string; bg?: string; weight?: number; size?: number } = {},
): THREE.Mesh {
  const cw = 256;
  const ch = Math.max(48, Math.round((256 * h) / w));
  if (typeof document === "undefined") {
    // headless unit tests: keep geometry valid without a canvas texture
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: opts.fg ?? "#14171c",
        transparent: !opts.bg,
        side: THREE.DoubleSide,
      }),
    );
  }
  const cv = document.createElement("canvas");
  cv.width = cw;
  cv.height = ch;
  const ctx = cv.getContext("2d")!;
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, cw, ch);
  } else {
    ctx.clearRect(0, 0, cw, ch);
  }
  ctx.fillStyle = opts.fg ?? "#14171c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = text.split("\n");
  let size = opts.size ?? Math.floor(ch * 0.55);
  const setFont = () => {
    ctx.font = `${opts.weight ?? 700} ${size}px system-ui, sans-serif`;
  };
  setFont();
  // shrink to fit the widest line
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  while (widest > cw - 10 && size > 8) {
    size -= 2;
    setFont();
  }
  const lh = size * 1.18;
  const y0 = ch / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, cw / 2, y0 + i * lh + 1));
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // our GL world is y-down (matches SVG): default flipY draws text upside down
  tex.flipY = false;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: !opts.bg, side: THREE.DoubleSide }),
  );
  return m;
}

/** phillips screw head facing the viewer (industrial detail) */
export function screwPhillips(x: number, y: number, z: number, r = 2.4): THREE.Group {
  const g = new THREE.Group();
  g.add(pinZ(x, y, z, z + 1.5, r, METAL()));
  const slotMat = mat("#3c4148", { rough: 0.5 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(r * 1.4, 0.65, 0.55), slotMat);
  a.position.set(x, y, z + 1.6);
  g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.65, r * 1.4, 0.55), slotMat);
  b.position.set(x, y, z + 1.6);
  g.add(b);
  return g;
}

/**
 * recessed screw terminal port (wire lands here): dark recess ring,
 * phillips screw, wire-entry shadow — placed at the exact terminal coord.
 */
export function termPort(
  x: number, y: number, z: number, label?: string, labelDy = 5.4,
): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.6, 18), mat("#3a3f46", { rough: 0.6 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, y, z + 0.6);
  g.add(rim);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.7, 16), mat("#0c0d0f", { rough: 0.85 }));
  hole.rotation.x = Math.PI / 2;
  hole.position.set(x, y, z + 1.1);
  g.add(hole);
  g.add(screwPhillips(x, y, z + 1.4, 1.7));
  if (label) {
    const t = labelPlane(label, 8, 3, { fg: "#e8eaed", size: 26 });
    t.position.set(x, y + labelDy, z + 2.2);
    g.add(t);
  }
  return g;
}

/** ventilation grille: n horizontal slots */
export function vents(
  x: number, y: number, z: number, w: number, h: number, n: number, vertical = false,
): THREE.Mesh {
  const gap = (vertical ? w : h) / n;
  const shape = new THREE.Shape();
  const sw = vertical ? w : w;
  const sh = vertical ? gap * 0.5 : (h / n) * 0.55;
  shape.moveTo(-sw / 2, -sh / 2);
  shape.lineTo(sw / 2, -sh / 2);
  shape.lineTo(sw / 2, sh / 2);
  shape.lineTo(-sw / 2, sh / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, mat("#0e1013", { rough: 0.85 }));
  if (vertical) {
    // stack vertically
    const inst = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const m = mesh.clone();
      m.position.set(x, y - h / 2 + gap * (i + 0.5), z);
      inst.add(m);
    }
    mesh.geometry.dispose();
    return inst as unknown as THREE.Mesh;
  }
  mesh.position.set(x, y, z);
  return mesh;
}

/** finned heat sink: base plate + n fins along x */
export function heatSink(
  w: number, h: number, d: number, fins: number, material: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.6), material);
  g.add(base);
  const fw = (w - 2) / fins - 0.8;
  for (let i = 0; i < fins; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(fw, h, d), material);
    fin.position.set(-w / 2 + 1 + (i + 0.5) * ((w - 2) / fins), 0, d / 2 + 0.8);
    g.add(fin);
  }
  return g;
}

/** knurled grip ring around a shaft (radial ridges) */
export function knurl(r: number, h: number, n: number, material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), material);
  g.add(core);
  const ridgeGeo = new THREE.BoxGeometry(0.5, h, 0.7);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const ridge = new THREE.Mesh(ridgeGeo, material);
    ridge.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    ridge.rotation.y = -a;
    g.add(ridge);
  }
  return g;
}

/** DIN-rail mounting foot on the back of a module */
export function dinClip(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.BoxGeometry(26, 6, 2.4), PLASTIC_DARK());
  rail.position.set(x, y, z);
  g.add(rail);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(10, 3.4, 3.2), mat("#3a3f46", { rough: 0.6 }));
  latch.position.set(x, y + 4, z - 1);
  g.add(latch);
  return g;
}

/** dispose a built group: geometries + non-cached materials + textures */
export function disposeModel(group: THREE.Object3D): void {
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(m)) m.forEach((x) => x.dispose());
    else if (m && m.userData.cached !== true) {
      const anyM = m as THREE.MeshStandardMaterial;
      anyM.map?.dispose();
      m.dispose();
    }
  });
}
