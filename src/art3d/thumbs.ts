/**
 * Offscreen3-D thumbnails for the library sidebar (§12): the SAME model
 * factories rendered once per type to a data URL, cached for the session.
 * One shared renderer — created lazily, never leaked into the app canvas.
 */
import * as THREE from "three";
import { buildDeviceGroup, MODELED_TYPES } from "./devices";

const cache = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

const SIZE = 80;

/** data URL for a type's3-D thumbnail; null when the type has no model yet */
export function thumbOf(type: string): string | null {
  if (!MODELED_TYPES.includes(type)) return null;
  const hit = cache.get(type);
  if (hit) return hit;
  try {
    renderer ??= new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(SIZE, SIZE, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1);
    key.position.set(80, -120, 260);
    scene.add(key);

    const g = buildDeviceGroup({
      id: "thumb",
      type,
      x: 0,
      y: 0,
      lit: true,
      pressed: false,
      energized: type === "contactor",
      params: {},
    });
    scene.add(g);

    // frame the model: terminals span ±30, art ≈ ±26 → ±40 square view
    const camera = new THREE.OrthographicCamera(-42, 42, -42, 42, 1, 2000);
    camera.position.z = 1000;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL("image/png");

    g.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[];
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat && mat.userData.cached !== true) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
    cache.set(type, url);
    return url;
  } catch {
    return null; // no GL in this environment — sidebar falls back to SVG glyph
  }
}
