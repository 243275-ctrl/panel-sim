/**
 * DeviceGL — visual skin for components: real WebGL meshes (three.js),
 * sibling canvas stacked ABOVE the wire layer. Interaction (selection,
 * terminals, labels) stays in the SVG layer above; export composites both
 * canvases. Mirrors the WireGL architecture exactly.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildDeviceGroup, disposeModel, type GlDevice } from "../art3d";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type { GlDevice };

interface Props {
  devices: GlDevice[];
  view: { x: number; y: number; k: number };
}

interface Core {
  host: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  root: THREE.Group;
  clock: THREE.Clock;
  raf: number;
  view: { x: number; y: number; k: number };
  dkey: string;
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

function disposeRoot(root: THREE.Group): void {
  for (const child of [...root.children]) {
    disposeModel(child);
    root.remove(child);
  }
}

function rebuild(c: Core, devices: GlDevice[]): void {
  disposeRoot(c.root);
  for (const d of devices) {
    // only types with a real model are rendered here; the rest keep SVG art
    try {
      c.root.add(buildDeviceGroup(d));
    } catch (err) {
      console.error("art3d model failed", d.type, err);
    }
  }
}

export function DeviceGL({ devices, view }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const core = useRef<Core | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true, // PNG/PDF export compositing
    });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.toneMapping = THREE.NoToneMapping; // exact colour coding (§14)
    renderer.domElement.className = "device-gl";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 900, 1100);
    camera.position.z = 1000;
    // professional PBR environment — real reflections on metals/plastics
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(140, -220, 420);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.45);
    fill.position.set(-160, 180, 300);
    scene.add(fill);
    const root = new THREE.Group();
    scene.add(root);

    const c: Core = {
      host,
      renderer,
      scene,
      camera,
      root,
      clock: new THREE.Clock(),
      raf: 0,
      view: { x: 0, y: 0, k: 1 },
      dkey: "",
    };
    core.current = c;
    syncCam(c);

    const loop = () => {
      c.raf = requestAnimationFrame(loop);
      c.renderer.render(c.scene, c.camera);
    };
    loop();

    const ro = new ResizeObserver(() => syncCam(c));
    ro.observe(host);

    return () => {
      cancelAnimationFrame(c.raf);
      ro.disconnect();
      disposeRoot(c.root);
      c.renderer.dispose();
      if (c.renderer.domElement.parentNode === host)
        host.removeChild(c.renderer.domElement);
      core.current = null;
    };
  }, []);

  useEffect(() => {
    const c = core.current;
    if (!c) return;
    c.view = view;
    syncCam(c);
  }, [view]);

  useEffect(() => {
    const c = core.current;
    if (!c) return;
    const k = JSON.stringify(
      devices.map((d) => [
        d.id,
        d.type,
        d.x,
        d.y,
        d.rot ?? 0,
        d.flip ?? false,
        d.lit,
        d.pressed,
        d.energized,
        d.params,
        d.spin ?? false,
        d.chans ?? null,
        d.text ?? null,
      ]),
    );
    if (k === c.dkey) return;
    c.dkey = k;
    rebuild(c, devices);
  }, [devices]);

  return <div ref={hostRef} className="device-gl-host" aria-hidden="true" />;
}
