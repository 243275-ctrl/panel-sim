import { useEffect, useRef, useState } from "react";
import type * as React from "react";
import {
  useDispatchApp,
  useApp,
  type Device,
  type Wire,
} from "../state/store";
import { termsOf, TYPE_META, termCount } from "../data/library";
import { DeviceArt } from "../art/Pictorial";
import { simulate } from "../solver/solver";
import { deviceRect, routeWire, terminalPos, wirePath, type Pt } from "./routing";
import { bbFootprint, isBreadboard } from "../data/breadboard";
import { WireGL, type GlWire } from "./WireGL";
import { DeviceGL, type GlDevice } from "./DeviceGL";
import { hasModel3d } from "../art3d";

const SNAP = 20;

const snap = (v: number) => Math.round(v / SNAP) * SNAP;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export function Canvas() {
  const s = useApp();
  const dispatch = useDispatchApp();
  const svgRef = useRef<SVGSVGElement>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number } | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(
    null,
  );
  const suppressClick = useRef(false);
  /** active terminal gesture: set on terminal pointer-down, resolved on pointer-up */
  const draftRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // resolve a terminal drag gesture on pointer-up (Tinkercad-style: press a
  // terminal, drag, release on the target terminal; a plain click stays armed)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const draft = draftRef.current;
      if (
        draft &&
        Math.abs(e.clientX - draft.x) + Math.abs(e.clientY - draft.y) > 6
      )
        draft.moved = true;
    };
    const up = (e: PointerEvent) => {
      const draft = draftRef.current;
      if (!draft) return;
      draftRef.current = null;
      if (!draft.moved) return; // click-click: keep the draft armed
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const term = el?.closest?.("[data-dev]") as SVGElement | null;
      const dev = term?.getAttribute("data-dev");
      const tn = term?.getAttribute("data-term");
      if (dev && tn !== null && tn !== undefined)
        dispatch({ t: "wireClick", dev, term: Number(tn) });
      else dispatch({ t: "wireCancel" });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [dispatch]);

  // drag a selected wire's bend handle: live preview via state, one undo entry on drop
  const [vdrag, setVdrag] = useState<{
    id: string;
    idx: number;
    x: number;
    y: number;
  } | null>(null);
  const vdragRef = useRef(vdrag);
  vdragRef.current = vdrag;
  useEffect(() => {
    if (!vdrag) return;
    const move = (e: PointerEvent) => {
      const p = toLocal(e.clientX, e.clientY);
      setVdrag((v) => (v ? { ...v, x: p.x, y: p.y } : v));
    };
    const up = () => {
      const v = vdragRef.current;
      setVdrag(null);
      if (!v) return;
      const w = s.wires.find((w) => w.id === v.id);
      if (!w?.bends) return;
      const orig = w.bends[v.idx];
      if (!orig || (orig.x === v.x && orig.y === v.y)) return; // plain click: no-op
      const bends = w.bends.map((b, i) =>
        i === v.idx ? { x: v.x, y: v.y } : b,
      );
      dispatch({ t: "wireBends", id: v.id, bends });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [vdrag, s.wires, dispatch]);

  const sim = simulate(s.devices, s.wires, s.pressed, s.running, {
    plcOut: s.plc.outputs,
    tripped: s.tripped,
    dig: s.dig,
  });

  // release held buttons on any pointer-up
  useEffect(() => {
    const up = () => {
      for (const id of s.pressed) dispatch({ t: "release", id });
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, [s.pressed, dispatch]);

  // PLC scan clock — one ladder scan per tick while running
  useEffect(() => {
    if (!s.running) return;
    const id = window.setInterval(() => dispatch({ t: "tick" }), 150);
    return () => window.clearInterval(id);
  }, [s.running, dispatch]);

  // wheel zoom (non-passive)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const v = viewRef.current;
      const k = clamp(v.k * Math.exp(-e.deltaY * 0.0015), 0.35, 8); // zoom-to-detail (§14)
      const f = k / v.k;
      setView({ k, x: mx - (mx - v.x) * f, y: my - (my - v.y) * f });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // keyboard: tools, delete, undo/redo, rotate/flip
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        dispatch({ t: e.shiftKey ? "redo" : "undo" });
      } else if (mod && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        dispatch({ t: "redo" });
      } else if (
        mod &&
        (e.key === "c" || e.key === "C") &&
        s.selection?.kind === "w"
      ) {
        e.preventDefault();
        dispatch({ t: "wireCopy", id: s.selection.id });
      } else if (
        mod &&
        (e.key === "v" || e.key === "V") &&
        s.selection?.kind === "w"
      ) {
        e.preventDefault();
        dispatch({ t: "wirePaste", id: s.selection.id });
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        dispatch({ t: "deleteSel" });
      } else if (e.key === "Escape") {
        dispatch({ t: "tool", tool: "select" });
        dispatch({ t: "select", sel: null });
      } else if (e.key === "w" || e.key === "W") {
        dispatch({ t: "tool", tool: "wire" });
      } else if (e.key === "v" || e.key === "V") {
        dispatch({ t: "tool", tool: "select" });
      } else if ((e.key === "r" || e.key === "R") && s.selection?.kind === "d") {
        dispatch({ t: "rotate" });
      } else if ((e.key === "m" || e.key === "M") && s.selection?.kind === "d") {
        dispatch({ t: "flip" });
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [dispatch, s.selection]);

  const toLocal = (clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    const v = viewRef.current;
    return {
      x: (clientX - r.left - v.x) / v.k,
      y: (clientY - r.top - v.y) / v.k,
    };
  };

  const onSurfacePointerDown = (e: React.PointerEvent) => {
    const target = e.target as SVGElement;
    if (!target.dataset?.bg) return;
    dragRef.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: view.x,
      oy: view.y,
    };
    suppressClick.current = false;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const onSurfacePointerMove = (e: React.PointerEvent) => {
    setMouse(toLocal(e.clientX, e.clientY));
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) suppressClick.current = true;
    setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy }));
  };

  const onSurfacePointerUp = () => {
    dragRef.current = null;
  };

  const onSurfaceClick = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const target = e.target as SVGElement;
    if (e.target !== e.currentTarget && !target.dataset?.bg) return;
    const p = toLocal(e.clientX, e.clientY);
    if (s.wireFrom) {
      // armed: a plain click drops a bend point into the draft
      // (Shift constrains the bend to the horizontal/vertical of the origin)
      let bx = p.x;
      let by = p.y;
      if (e.shiftKey) {
        const od = s.devices.find((d) => d.id === s.wireFrom!.dev);
        if (od) {
          const o = terminalPos(od, s.wireFrom.term);
          if (Math.abs(p.x - o.x) < Math.abs(p.y - o.y)) by = o.y;
          else bx = o.x;
        }
      }
      dispatch({ t: "wireBend", x: bx, y: by });
      return;
    }
    if (s.tool === "place" && s.placeType) {
      dispatch({ t: "place", id: "x", x: snap(p.x), y: snap(p.y) });
    } else if (s.tool === "select") {
      dispatch({ t: "select", sel: null });
    }
  };

  const onSurfaceContextMenu = (e: React.MouseEvent) => {
    if (s.wireFrom) {
      e.preventDefault();
      dispatch({ t: "wireCancel" });
    }
  };

  const onDevicePointerDown = (e: React.PointerEvent, d: Device) => {
    e.stopPropagation();
    if (s.tool === "wire" || s.tool === "place") return;
    dispatch({ t: "select", sel: { kind: "d", id: d.id } });
    if ((d.type === "button" || d.type === "button-nc") && s.running)
      dispatch({ t: "press", id: d.id });
  };

  const onTerminalPointerDown = (
    e: React.PointerEvent,
    d: Device,
    term: number,
  ) => {
    e.stopPropagation();
    if (s.tool === "place") return;
    // select mode: a hole click also selects its device — breadboards are
    // all-holes, so without this they can never be selected (body unreachable)
    if (s.tool === "select")
      dispatch({ t: "select", sel: { kind: "d", id: d.id } });
    draftRef.current = { x: e.clientX, y: e.clientY, moved: false };
    dispatch({ t: "wireClick", dev: d.id, term });
  };

  const deviceByName = (id: string) => s.devices.find((d) => d.id === id)!;
  const fromPos =
    s.wireFrom && s.devices.some((d) => d.id === s.wireFrom!.dev)
      ? terminalPos(deviceByName(s.wireFrom.dev), s.wireFrom.term)
      : null;

  const transform = `translate(${view.x} ${view.y}) scale(${view.k})`;

  // one geometry pass feeds both layers: SVG hit/handles + WebGL tubes
  const wireViews: {
    w: Wire;
    d: string;
    bendsEff: Pt[];
    pts: Pt[];
    isLive: boolean;
    isSel: boolean;
  }[] = [];
  for (const w of s.wires) {
    const da = s.devices.find((d) => d.id === w.a.dev);
    const db = s.devices.find((d) => d.id === w.b.dev);
    if (!da || !db) continue;
    const pa = terminalPos(da, w.a.term);
    const pb = terminalPos(db, w.b.term);
    const bendsEff = (w.bends ?? []).map((b, i) =>
      vdrag && vdrag.id === w.id && vdrag.idx === i
        ? { x: vdrag.x, y: vdrag.y }
        : b,
    );
    wireViews.push({
      w,
      d: wirePath(pa, pb, w.bends ? bendsEff : undefined),
      bendsEff,
      pts: [pa, ...bendsEff, pb],
      isLive: s.running && sim.live.has(w.id),
      isSel: s.selection?.kind === "w" && s.selection.id === w.id,
    });
  }
  const glWires: GlWire[] = wireViews.map((v) => ({
    id: v.w.id,
    pts: v.pts,
    color: v.w.color ?? null,
    thickness: v.w.thickness ?? 2,
    live: v.isLive,
    sel: v.isSel,
  }));
  const glPreview: Pt[] | null = (() => {
    if (!fromPos || !mouse) return null;
    const pt = { x: snap(mouse.x), y: snap(mouse.y) };
    const manual = s.wireFrom?.bends ?? [];
    if (manual.length) return [fromPos, ...manual, pt];
    // same smart router as create: the rubber band never cuts through a body
    // exclude the source device and whatever body the cursor is aiming into
    // (breadboard holes live INSIDE the board rect — routing must not wrap
    // around the board just to leave or reach a hole)
    const srcId = s.wireFrom?.dev;
    const inRect = (r: { x: number; y: number; w: number; h: number }, p: Pt) =>
      p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    const obstacles = s.devices
      .filter((d) => d.id !== srcId && !inRect(deviceRect(d), pt))
      .map((d) => deviceRect(d));
    const others = wireViews.map((v) => v.pts);
    return [fromPos, ...routeWire(fromPos, pt, obstacles, others), pt];
  })();

  const glDevices: GlDevice[] = s.devices.map((d) => ({
    id: d.id,
    type: d.type,
    x: d.x,
    y: d.y,
    rot: d.rot,
    flip: d.flip,
    lit: sim.lit.has(d.id),
    pressed: s.pressed.includes(d.id),
    energized: sim.energized.has(d.id),
    params: d.params,
    spin: sim.spin.has(d.id),
    chans: sim.channels?.[d.id],
    text: s.texts?.[d.id],
  }));

  return (
    <div className="canvas-wrap">
      {s.running && sim.faults.length > 0 && (
        <div
          className={`banner ${sim.faults.some((f) => f.includes("Short")) ? "danger" : "warn"}`}
          role="alert"
        >
          <span aria-hidden>⚠</span> {sim.faults[0]}
          {sim.faults.length > 1 && ` (+${sim.faults.length - 1} more)`}
        </div>
      )}
      {/* back layer: canvas colour + grid (visual only, no pointer events) */}
      <svg className="canvas canvas-back" aria-hidden="true">

        <defs>
          <pattern
            id="gridMinor"
            width={SNAP}
            height={SNAP}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${SNAP} 0 L 0 0 0 ${SNAP}`}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1"
            />
          </pattern>
          <pattern
            id="gridMajor"
            width={SNAP * 5}
            height={SNAP * 5}
            patternUnits="userSpaceOnUse"
          >
            <rect width={SNAP * 5} height={SNAP * 5} fill="url(#gridMinor)" />
            <path
              d={`M ${SNAP * 5} 0 L 0 0 0 ${SNAP * 5}`}
              fill="none"
              stroke="var(--color-border-input)"
              strokeWidth="1"
              opacity="0.5"
            />
          </pattern>
        </defs>
        <g transform={transform}>
          <rect
            x={-4000}
            y={-4000}
            width={12000}
            height={12000}
            fill="var(--color-canvas)"
          />
          <rect
            x={-4000}
            y={-4000}
            width={12000}
            height={12000}
            fill="url(#gridMajor)"
          />
          {/* panel board backdrop (our own generic enclosure + DIN rails) */}
          <g pointerEvents="none">
            <rect x={60} y={80} width={840} height={340} rx={10} fill="#e9ebee" stroke="#b9c0c7" strokeWidth="3" />
            <rect x={72} y={92} width={816} height={316} rx={6} fill="none" stroke="#f5f6f8" strokeWidth="2" />
            {[240, 350].map((ry) => (
              <g key={ry}>
                <rect x={90} y={ry - 6} width={780} height={12} rx={2} fill="#c8ced4" stroke="#8a939c" strokeWidth="1.4" />
                <line x1={94} y1={ry - 3} x2={866} y2={ry - 3} stroke="#eef0f2" strokeWidth="1.6" />
                <ScrewDot x={100} y={ry} />
                <ScrewDot x={860} y={ry} />
              </g>
            ))}
            <text x={78} y={410} fontSize={11} fill="#8a939c" fontWeight="600">
              DIN rail panel
            </text>
          </g>
        </g>
      </svg>

      {/* wires: real WebGL tubes — interaction stays in the front SVG */}
      <WireGL wires={glWires} preview={glPreview} view={view} />
      <DeviceGL devices={glDevices} view={view} />

      {/* front layer: every interaction, device, handle and annotation */}
      <svg
        ref={svgRef}
        className={`canvas canvas-front tool-${s.tool}`}
        onClick={onSurfaceClick}
        onPointerDown={onSurfacePointerDown}
        onPointerMove={onSurfacePointerMove}
        onPointerUp={onSurfacePointerUp}
        onPointerLeave={() => setMouse(null)}
        onContextMenu={onSurfaceContextMenu}
      >
        <g transform={transform}>
          <rect
            data-bg="1"
            x={-4000}
            y={-4000}
            width={12000}
            height={12000}
            fill="transparent"
          />


          {/* wires */}
          {wireViews.map((v) => {
            const { w, d, bendsEff, pts, isSel } = v;
            return (
              <g key={w.id}>
                {/* invisible fat hit path — selection/hover live here */}
                <path
                  d={d}
                  stroke="transparent"
                  strokeWidth={14 / view.k}
                  fill="none"
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (s.tool === "select")
                      dispatch({ t: "select", sel: { kind: "w", id: w.id } });
                  }}
                />
                {/* bend handles (drag = move, double-click = remove) */}
                {isSel &&
                  bendsEff.map((b, i) => (
                    <circle
                      key={`v${i}`}
                      cx={b.x}
                      cy={b.y}
                      r={5 / Math.max(0.6, view.k)}
                      fill="var(--color-accent)"
                      stroke="#fff"
                      strokeWidth={1.5}
                      style={{ cursor: "move", pointerEvents: "all" }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setVdrag({ id: w.id, idx: i, x: b.x, y: b.y });
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        dispatch({
                          t: "wireBends",
                          id: w.id,
                          bends: (w.bends ?? []).filter((_, j) => j !== i),
                        });
                      }}
                    />
                  ))}
                {isSel &&
                  pts.slice(0, -1).map((p0, seg) => {
                    const p1 = pts[seg + 1];
                    const mx = (p0.x + p1.x) / 2;
                    const my = (p0.y + p1.y) / 2;
                    return (
                      <circle
                        key={`m${seg}`}
                        cx={mx}
                        cy={my}
                        r={4 / Math.max(0.6, view.k)}
                        fill="var(--color-bg)"
                        stroke="var(--color-text)"
                        strokeWidth={1.5}
                        opacity={0.75}
                        style={{ cursor: "copy", pointerEvents: "all" }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          const bends = [...(w.bends ?? [])];
                          bends.splice(seg, 0, { x: mx, y: my });
                          dispatch({ t: "wireBends", id: w.id, bends });
                        }}
                      />
                    );
                  })}
              </g>
            );
          })}

          {/* wire preview is drawn by WireGL (dashed accent tube) */}

          {/* devices */}
          {s.devices.map((d) => (
            <DeviceG
              key={d.id}
              d={d}
              lit={
                sim.lit.has(d.id) &&
                !(d.type === "overload" && s.tripped[d.id])
              }
              readings={sim.readings}
              chans={sim.channels?.[d.id]}
              text={s.texts?.[d.id]}
              spin={sim.spin.has(d.id)}
              io={
                d.type === "plc"
                  ? { ins: s.plc.inputs, outs: s.plc.outputs }
                  : undefined
              }
              readout={
                d.type === "overload" && s.tripped[d.id]
                  ? { text: "TRIP", frac: 1 }
                  : meterReadout(d, sim.readings[d.id])
              }
              selected={
                s.selection?.kind === "d" && s.selection.id === d.id
              }
              wireMode={s.tool === "wire"}
              wireFromHere={s.wireFrom?.dev === d.id ? s.wireFrom.term : null}
              k={view.k}
              onPointerDown={onDevicePointerDown}
              onTerminalPointerDown={onTerminalPointerDown}
            />
          ))}

          {/* ghost while placing */}
          {s.tool === "place" && s.placeType && mouse && (
            <g
              transform={`translate(${snap(mouse.x)} ${snap(mouse.y)})`}
              opacity="0.55"
              pointerEvents="none"
            >
              <DeviceArt type={s.placeType} />
              <text className="dev-label" y={44} textAnchor="middle">
                {TYPE_META[s.placeType]?.short ?? s.placeType}
              </text>
            </g>
          )}
        </g>
      </svg>
      <div className="zoom-badge" aria-hidden>
        {Math.round(view.k * 100)}% · scroll to zoom · drag to pan
      </div>
    </div>
  );
}

function ScrewDot({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={3.4} fill="#aab4bd" stroke="#3d4852" strokeWidth="1.1" />
      <line x1={x - 2} y1={y} x2={x + 2} y2={y} stroke="#3d4852" strokeWidth="1.2" />
    </g>
  );
}

function meterReadout(
  d: Device,
  r?: { v: number; i: number },
): { text: string; frac?: number } | undefined {
  if (!r) return undefined;
  switch (d.type) {
    case "voltmeter":
      return { text: `${r.v.toFixed(1)} V`, frac: r.v / 500 };
    case "ammeter":
      return { text: `${r.i.toFixed(2)} A`, frac: r.i / 50 };
    case "multimeter":
      return { text: `${r.v.toFixed(2)} V` };
    case "clamp":
      return { text: `${r.i.toFixed(2)} A` };
    case "overload": {
      const rating = d.params.in ?? 6.3;
      return { text: `${r.i.toFixed(2)} A`, frac: Math.min(1, r.i / rating) };
    }
    case "vfd": {
      const run = d.params.run === 1;
      return { text: run ? `${(d.params.f ?? 50).toFixed(1)} Hz` : "STOP" };
    }
    default:
      return undefined;
  }
}

function deviceLabel(d: Device, readings?: Record<string, { v: number }>): string {
  const short = (TYPE_META[d.type]?.short ?? d.type).toLowerCase();
  if (d.type === "source") return `${d.name} · ${d.params.v ?? 24} V`;
  if (d.type === "resistor" || d.type === "lamp" || d.type === "lamp-amber")
    return `${d.name} · ${d.params.r ?? 100} Ω`;
  if (d.type === "motor" || d.type === "motor-1ph" || d.type === "motor-dc") {
    const v = Math.abs(readings?.[d.id]?.v ?? 0);
    return v > 10
      ? `${d.name} · ${Math.round((1500 * Math.min(v, 400)) / 400)} rpm`
      : `${d.name} · stopped`;
  }
  if (d.type === "vfd")
    return `${d.name} · ${d.params.run === 1 ? `${d.params.f ?? 50} Hz` : "stopped"}`;
  return `${d.name} · ${short}`;
}

function DeviceG(props: {
  d: Device;
  lit: boolean;
  readout?: { text: string; frac?: number };
  readings?: Record<string, { v: number }>;
  io?: { ins: boolean[]; outs: boolean[] };
  chans?: boolean[];
  text?: [string, string];
  spin?: boolean;
  selected: boolean;
  wireMode: boolean;
  wireFromHere: number | null;
  k: number;
  onPointerDown: (e: React.PointerEvent, d: Device) => void;
  onTerminalPointerDown: (e: React.PointerEvent, d: Device, term: number) => void;
}) {
  const { d, lit, readout, readings, io, chans, text, spin, selected, wireMode, wireFromHere, k } = props;
  const rot = d.rot ?? 0;
  const fp = isBreadboard(d.type) ? bbFootprint(d.type) : { w: 46, h: 44 };
  return (
    <g
      transform={`translate(${d.x} ${d.y})`}
      className={`device ${selected ? "sel" : ""}`}
      style={{ cursor: "pointer" }}
      onPointerDown={(e) => props.onPointerDown(e, d)}
      role="img"
      aria-label={`${d.name} ${d.type}${lit ? " lit" : ""}`}
    >
      {selected && (
        <rect
          className="sel-ring"
          x={isBreadboard(d.type) ? -fp.w : -44}
          y={isBreadboard(d.type) ? -fp.h : -40}
          width={isBreadboard(d.type) ? fp.w * 2 : 88}
          height={isBreadboard(d.type) ? fp.h * 2 : 80}
          rx={8}
        />
      )}
      {hasModel3d(d.type) ? (
        //3-D model is rendered by DeviceGL under this layer — keep a hit area
        <rect
          x={-fp.w - 2}
          y={-fp.h - 2}
          width={fp.w * 2 + 4}
          height={fp.h * 2 + 4}
          fill="transparent"
        />
      ) : (
        <g transform={`rotate(${rot})${d.flip ? " scale(-1 1)" : ""}`}>
          <DeviceArt
            type={d.type}
            lit={lit}
            readout={readout}
            io={io}
            params={d.params}
            chans={chans}
            text={text}
            spin={spin}
          />
        </g>
      )}
      <text
        className="dev-label"
        y={isBreadboard(d.type) ? fp.h + 10 : 44}
        textAnchor="middle"
      >
        {deviceLabel(d, readings)}
      </text>
      {Array.from({ length: termCount(d.type) }, (_, t) => {
        const p = terminalPos(d, t);
        const lx = p.x - d.x;
        const ly = p.y - d.y;
        return (
          <g key={t} transform={`translate(${lx} ${ly})`}>
            <circle
              className={`term ${wireMode ? "hot" : ""} ${
                wireFromHere === t ? "on" : ""
              }${isBreadboard(d.type) ? " bb-hole" : ""}`}
              r={
                (isBreadboard(d.type) ? (wireMode ? 3.4 : 2.4) : wireMode ? 7 : 5) /
                Math.max(0.6, k)
              }
              data-dev={d.id}
              data-term={t}
              onPointerDown={(e) => props.onTerminalPointerDown(e, d, t)}
              style={{ cursor: wireMode ? "crosshair" : "pointer" }}
            />
            <circle
              r={
                (isBreadboard(d.type) ? (wireMode ? 9.5 : 7) : wireMode ? 16 : 11) /
                Math.max(0.6, k)
              }
              fill="transparent"
              data-dev={d.id}
              data-term={t}
              onPointerDown={(e) => props.onTerminalPointerDown(e, d, t)}
            >
              <title>{`${d.name} · ${termsOf(d.type)[t] ?? t + 1}`}</title>
            </circle>
          </g>
        );
      })}
    </g>
  );
}
