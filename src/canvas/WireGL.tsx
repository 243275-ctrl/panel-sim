/**
 * WireGL — visual skin for wires: real WebGL tubes (three.js).
 * Interaction stays entirely in the SVG layer above (pointer-events:none
 * here), so hit-testing, bend handles and selection are unchanged.
 * The orthographic camera mirrors the SVG pan/zoom transform exactly.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Pt } from "./routing";

export interface GlWire {
  id: string;
  pts: Pt[];
  color: string | null;
  thickness: number;
  live: boolean;
  sel: boolean;
}

interface Props {
  wires: GlWire[];
  preview: Pt[] | null;
  view: { x: number; y: number; k: number };
}

const OUTLINE = "#14171c";
const ACCENT = "#6d28d9";
const LIVE_COLOR = "#16a34a";
const DEFAULT_WIRE = "#3d4450";

interface Body {
  mat: THREE.MeshStandardMaterial;
  live: boolean;
  sel: boolean;
}

interface Core {
  host: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  group: THREE.Group;
  clock: THREE.Clock;
  raf: number;
  wires: GlWire[];
  preview: Pt[] | null;
  view: { x: number; y: number; k: number };
  wkey: string;
  pkey: string;
  bodies: Body[];
}

function dedupe(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (!l || Math.abs(l.x - p.x) > 0.01 || Math.abs(l.y - p.y) > 0.01)
      out.push(p);
  }
  return out.length >= 2 ? out : pts.slice(0, 2);
}

function makeCurve(pts: Pt[], z = 0): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = pts.map((p) => new THREE.Vector3(p.x, p.y, z));
  for (let i = 0; i < v.length - 1; i++) {
    const a = v[i];
    let b = v[i + 1];
    if (a.distanceToSquared(b) < 0.0001)
      b = a.clone().add(new THREE.Vector3(0.01, 0, 0));
    path.add(new THREE.LineCurve3(a, b));
  }
  return path;
}

/** dark outline hull + glossy body + junction spheres at every point */
function buildWire(
  c: Core,
  pts: Pt[],
  radius: number,
  color: string,
  live: boolean,
  sel: boolean,
  opacity: number,
  z: number,
): void {
  const curve = makeCurve(pts, z);
  const segs = Math.max(8, (pts.length - 1) * 10);

  const outlineGeo = new THREE.TubeGeometry(curve, segs, radius * 1.45, 8, false);
  const outlineMat = new THREE.MeshBasicMaterial({
    color: OUTLINE,
    side: THREE.BackSide,
    transparent: opacity < 1,
    opacity,
    depthWrite: false, // inverted hull: rims only, never occlude the body
  });
  c.group.add(new THREE.Mesh(outlineGeo, outlineMat));

  const bodyGeo = new THREE.TubeGeometry(curve, segs, radius, 10, false);
  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.3,
    metalness: 0.08,
    emissive: new THREE.Color(live ? LIVE_COLOR : sel ? ACCENT : "#000000"),
    emissiveIntensity: live ? 0.3 : sel ? 0.45 : 0,
    transparent: opacity < 1,
    opacity,
  });
  c.group.add(new THREE.Mesh(bodyGeo, bodyMat));
  c.bodies.push({ mat: bodyMat, live, sel });

  const sphGeo = new THREE.SphereGeometry(radius * 1.35, 14, 12);
  for (const p of pts) {
    const sph = new THREE.Mesh(sphGeo, bodyMat);
    sph.position.set(p.x, p.y, z);
    c.group.add(sph);
  }
}

function disposeGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    const mesh = child as THREE.Mesh;
    mesh.geometry?.dispose();
    const m = mesh.material;
    if (Array.isArray(m)) m.forEach((x) => x.dispose());
    else m?.dispose();
    group.remove(child);
  }
}

function syncCam(c: Core): void {
  const w = c.host.clientWidth || 1;
  const h = c.host.clientHeight || 1;
  const { x, y, k } = c.view;
  c.camera.left = (0 - x) / k;
  c.camera.right = (w - x) / k;
  c.camera.top = (0 - y) / k;
  c.camera.bottom = (h - y) / k;
  c.camera.updateProjectionMatrix();
  c.renderer.setSize(w, h, false);
}

function rebuild(c: Core): void {
  disposeGroup(c.group);
  c.bodies = [];
  // tiny per-wire z steps: overlapping runs layer deterministically (no
  // z-fighting) and the topmost wire always shows its own colour
  let i = 0;
  for (const w of c.wires) {
    const pts = dedupe(w.pts);
    if (pts.length < 2) continue;
    const radius = Math.max(0.6, w.thickness / 2);
    buildWire(
      c,
      pts,
      radius,
      w.color ?? DEFAULT_WIRE,
      w.live,
      w.sel,
      1,
      i * 0.03,
    );
    i++;
  }
  if (c.preview && c.preview.length >= 2) {
    buildWire(c, dedupe(c.preview), 1.4, ACCENT, false, false, 0.85, 40); // above device layer
  }
}

export function WireGL({ wires, preview, view }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const core = useRef<Core | null>(null);

  // init once
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true, // required for PNG/PDF export compositing
    });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.domElement.className = "wire-gl";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // tight near/far around z≈0: wire z-steps are ~0.03 — a wide frustum
    // would quantise them away and overlapping wires would z-fight
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 900, 1100);
    camera.position.z = 1000;
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 0.95);
    key.position.set(140, -220, 420);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.3);
    fill.position.set(-160, 180, 260);
    scene.add(fill);
    const group = new THREE.Group();
    scene.add(group);

    const c: Core = {
      host,
      renderer,
      scene,
      camera,
      group,
      clock: new THREE.Clock(),
      raf: 0,
      wires: [],
      preview: null,
      view: { x: 0, y: 0, k: 1 },
      wkey: "",
      pkey: "",
      bodies: [],
    };
    core.current = c;
    syncCam(c);

    const loop = () => {
      c.raf = requestAnimationFrame(loop);
      const t = c.clock.getElapsedTime();
      for (const b of c.bodies)
        b.mat.emissiveIntensity = b.live
          ? 0.3 + 0.28 * Math.sin(t * 5)
          : b.sel
            ? 0.45
            : 0;
      c.renderer.render(c.scene, c.camera);
    };
    loop();

    const ro = new ResizeObserver(() => syncCam(c));
    ro.observe(host);

    return () => {
      cancelAnimationFrame(c.raf);
      ro.disconnect();
      disposeGroup(c.group);
      c.renderer.dispose();
      if (c.renderer.domElement.parentNode === host)
        host.removeChild(c.renderer.domElement);
      core.current = null;
    };
  }, []);

  // camera follows pan/zoom (mirrors the SVG transform)
  useEffect(() => {
    const c = core.current;
    if (!c) return;
    c.view = view;
    syncCam(c);
  }, [view]);

  // geometry rebuilds — keys prevent churn from unrelated parent renders
  useEffect(() => {
    const c = core.current;
    if (!c) return;
    c.wires = wires;
    const k = JSON.stringify(
      wires.map((w) => [w.id, w.thickness, w.color, w.live, w.sel, w.pts]),
    );
    if (k === c.wkey) return;
    c.wkey = k;
    rebuild(c);
  }, [wires]);

  useEffect(() => {
    const c = core.current;
    if (!c) return;
    c.preview = preview;
    const k = JSON.stringify(preview);
    if (k === c.pkey) return;
    c.pkey = k;
    rebuild(c);
  }, [preview]);

  return <div ref={hostRef} className="wire-gl-host" aria-hidden="true" />;
}
