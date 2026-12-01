import { describe, expect, it } from "vitest";
import type { Action, State, Wire } from "./store";
import { initial, reducer } from "./store";
import type { Device } from "./store";
import { deviceRect, pathHitsRect, terminalPos } from "../canvas/routing";
import { parseAndValidate, serialize } from "./psim";

const run = (actions: Action[], base: State = initial): State =>
  actions.reduce((st, a) => reducer(st, a), base);

describe("wire gestures (Tinkercad-style)", () => {
  it("arms on first terminal press, connects on the second", () => {
    let s = run([{ t: "wireClick", dev: "A1", term: 0 }]);
    expect(s.wireFrom).toEqual({ dev: "A1", term: 0 });
    expect(s.wires).toHaveLength(0);
    s = reducer(s, { t: "wireClick", dev: "K1", term: 1 });
    expect(s.wireFrom).toBeNull();
    expect(s.wires).toHaveLength(1);
    expect(s.wires[0].a).toEqual({ dev: "A1", term: 0 });
    expect(s.wires[0].b).toEqual({ dev: "K1", term: 1 });
  });

  it("pressing the same terminal again disarms", () => {
    const s = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "A1", term: 0 },
    ]);
    expect(s.wireFrom).toBeNull();
    expect(s.wires).toHaveLength(0);
  });

  it("duplicate connections are refused (and disarm)", () => {
    let s = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "K1", term: 1 },
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "K1", term: 1 },
    ]);
    expect(s.wires).toHaveLength(1);
    expect(s.wireFrom).toBeNull();
    s = reducer(s, { t: "wireClick", dev: "K1", term: 0 });
    expect(s.wireFrom).toEqual({ dev: "K1", term: 0 });
  });

  it("wireCancel drops the draft without touching the document", () => {
    const s = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireCancel" },
    ]);
    expect(s.wireFrom).toBeNull();
    expect(s.wires).toHaveLength(0);
    expect(s.past).toHaveLength(0); // transient: no undo entry
  });
});

describe("wire colors", () => {
  const wired = () =>
    run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "K1", term: 1 },
    ]);

  it("sets, clears and pushes an undo snapshot", () => {
    let s = wired();
    expect(s.past.length).toBeGreaterThan(0); // creating the wire is undoable
    const before = s.past.length;
    s = reducer(s, { t: "wireColor", id: s.wires[0].id, color: "#d64545" });
    expect(s.wires[0].color).toBe("#d64545");
    expect(s.past.length).toBe(before + 1);
    s = reducer(s, { t: "wireColor", id: s.wires[0].id, color: null });
    expect(s.wires[0].color).toBeUndefined();
    s = reducer(s, { t: "undo" });
    expect(s.wires[0].color).toBe("#d64545"); // undo restores the color
  });

  it("round-trips through the .psim format", () => {
    const D1 = { id: "A1", type: "relay" as const, name: "A1", x: 0, y: 0, params: {} };
    const D2 = { id: "K1", type: "lamp" as const, name: "K1", x: 80, y: 0, params: {} };
    const W: Wire = {
      id: "w1",
      a: { dev: "A1", term: 0 },
      b: { dev: "K1", term: 1 },
      color: "#2b6cb0",
    };
    const res = parseAndValidate(serialize([D1, D2], [W], "T"));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.doc.wires[0].color).toBe("#2b6cb0");
  });

  it("loads old files without colors, rejects malformed colors", () => {
    const D1 = { id: "A1", type: "relay" as const, name: "A1", x: 0, y: 0, params: {} };
    const plain: Wire = {
      id: "w1",
      a: { dev: "A1", term: 0 },
      b: { dev: "A1", term: 1 },
    };
    const ok = parseAndValidate(serialize([D1], [plain], "T"));
    expect(ok.ok).toBe(true);

    const bad: Wire = { ...plain, color: "red" };
    const res = parseAndValidate(serialize([D1], [bad], "T"));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors.join(" ")).toContain("#rrggbb");
  });
});

describe("wire bends (manual)", () => {
  it("clicking the canvas while armed drops a bend; the new wire keeps it", () => {
    let s = run([{ t: "wireClick", dev: "A1", term: 0 }]);
    s = reducer(s, { t: "wireBend", x: 12.5, y: -8 });
    expect(s.wireFrom?.bends).toEqual([{ x: 12.5, y: -8 }]);
    expect(s.past).toHaveLength(0); // transient: no undo entry
    s = reducer(s, { t: "wireClick", dev: "K1", term: 1 });
    expect(s.wires[0].bends).toEqual([{ x: 12.5, y: -8 }]);
    expect(s.wireFrom).toBeNull();
  });

  it("stays straight when no bends are added", () => {
    const s = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "K1", term: 1 },
    ]);
    expect(s.wires[0].bends).toBeUndefined();
  });

  it("wireBends replaces vertices (undoable); wireCancel drops draft bends", () => {
    let s = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireBend", x: 10, y: 10 },
      { t: "wireClick", dev: "K1", term: 1 },
    ]);
    const before = s.past.length;
    s = reducer(s, {
      t: "wireBends",
      id: s.wires[0].id,
      bends: [{ x: 50, y: 60 }],
    });
    expect(s.wires[0].bends).toEqual([{ x: 50, y: 60 }]);
    expect(s.past.length).toBe(before + 1);
    s = reducer(s, { t: "undo" });
    expect(s.wires[0].bends).toEqual([{ x: 10, y: 10 }]);

    const c = run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireBend", x: 1, y: 2 },
      { t: "wireCancel" },
    ]);
    expect(c.wireFrom).toBeNull();
    expect(c.past).toHaveLength(0);
  });

  it("psim round-trips bends and rejects malformed points", () => {
    const D1 = {
      id: "A1",
      type: "relay" as const,
      name: "A1",
      x: 0,
      y: 0,
      params: {},
    };
    const W: Wire = {
      id: "w1",
      a: { dev: "A1", term: 0 },
      b: { dev: "A1", term: 1 },
      bends: [{ x: 5, y: -3 }],
    };
    const ok = parseAndValidate(serialize([D1], [W], "T"));
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.doc.wires[0].bends).toEqual([{ x: 5, y: -3 }]);

    const bad: Wire = {
      ...W,
      bends: [{ x: "5" as unknown as number, y: 0 }],
    };
    const res = parseAndValidate(serialize([D1], [bad], "T"));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors.join(" ")).toContain("bends[0]");
  });
});

describe("wire style (thickness / type)", () => {
  const wired = () =>
    run([
      { t: "wireClick", dev: "A1", term: 0 },
      { t: "wireClick", dev: "K1", term: 1 },
    ]);

  it("sets thickness and wtype, undo restores", () => {
    let s = wired();
    const before = s.past.length;
    s = reducer(s, {
      t: "wireStyle",
      id: s.wires[0].id,
      thickness: 3,
      wtype: "power",
    });
    expect(s.wires[0].thickness).toBe(3);
    expect(s.wires[0].wtype).toBe("power");
    expect(s.past.length).toBe(before + 1);
    s = reducer(s, { t: "undo" });
    expect(s.wires[0].thickness).toBeUndefined();
    s = reducer(s, {
      t: "wireStyle",
      id: s.wires[0].id,
      wtype: null,
    });
    expect(s.wires[0].wtype).toBeUndefined();
  });

  it("copy / paste moves a full style between wires", () => {
    let s = wired();
    s = reducer(s, { t: "wireColor", id: s.wires[0].id, color: "#d64545" });
    s = reducer(s, {
      t: "wireStyle",
      id: s.wires[0].id,
      thickness: 4,
      wtype: "control",
    });
    s = reducer(s, { t: "wireCopy", id: s.wires[0].id });
    expect(s.wireClipboard?.color).toBe("#d64545");
    // second wire
    s = reducer(s, { t: "wireClick", dev: "A1", term: 1 });
    s = reducer(s, { t: "wireClick", dev: "K1", term: 0 });
    const other = s.wires[1];
    s = reducer(s, { t: "wirePaste", id: other.id });
    expect(s.wires[1].color).toBe("#d64545");
    expect(s.wires[1].thickness).toBe(4);
    expect(s.wires[1].wtype).toBe("control");
  });
});

describe("smart routing + compatibility on create", () => {
  const dev = (
    id: string,
    type: "relay" | "lamp" | "source" | "ac-source" | "contactor",
    x: number,
    y: number,
  ) => ({ id, type, name: id, x, y, params: {} });
  const withDevs = (devices: Device[]) => ({ ...initial, devices });

  it("auto-bends around a component standing between the terminals", () => {
    const base = withDevs([
      dev("A1", "relay", 0, 0),
      dev("X1", "lamp", 100, 0),
      dev("K1", "contactor", 200, 0),
    ]);
    const s = run(
      [
        { t: "wireClick", dev: "A1", term: 1 },
        { t: "wireClick", dev: "K1", term: 0 },
      ],
      base,
    );
    expect(s.wires).toHaveLength(1);
    const bends = s.wires[0].bends ?? [];
    expect(bends.length).toBeGreaterThan(0);
    // path must not cross the lamp body
    const pts = [
      terminalPos(base.devices[0], 1),
      ...bends,
      terminalPos(base.devices[2], 0),
    ];
    expect(pathHitsRect(pts, deviceRect(base.devices[1]))).toBe(false);
  });

  it("warns (but allows) two live supply outputs", () => {
    const base = withDevs([
      dev("V1", "source", 0, 0),
      dev("V2", "source", 200, 0),
    ]);
    const s = run(
      [
        { t: "wireClick", dev: "V1", term: 0 },
        { t: "wireClick", dev: "V2", term: 0 },
      ],
      base,
    );
    expect(s.wires).toHaveLength(1); // allowed
    expect(s.notice).toMatch(/live supply outputs/i);
  });

  it("warns when AC and DC domains mix", () => {
    const base = withDevs([
      dev("V1", "source", 0, 0),
      dev("U1", "ac-source", 200, 0),
    ]);
    const s = run(
      [
        { t: "wireClick", dev: "V1", term: 0 },
        { t: "wireClick", dev: "U1", term: 0 },
      ],
      base,
    );
    expect(s.wires).toHaveLength(1);
    expect(s.notice).toMatch(/AC and DC/i);
  });

  it("stays silent for a normal live-to-load connection", () => {
    const base = withDevs([
      dev("V1", "source", 0, 0),
      dev("K1", "relay", 200, 0),
    ]);
    const s = run(
      [
        { t: "wireClick", dev: "V1", term: 0 },
        { t: "wireClick", dev: "K1", term: 0 },
      ],
      base,
    );
    expect(s.wires).toHaveLength(1);
    expect(s.notice).toBeNull();
  });
});

describe("auto-colour on create + clipboard bends (G4/G9)", () => {
  const dev = (id: string, type: Device["type"], x: number, y: number) => ({
    id,
    type,
    name: id,
    x,
    y,
    params: {},
  });
  const withDevs = (devices: Device[]) => ({ ...initial, devices });

  it("colours new wires from terminal kinds: supply red, ground black, signal default", () => {
    const base = withDevs([
      dev("V1", "source", 0, 0),
      dev("H1", "lamp", 120, 0),
      dev("S1", "relay", 240, 0),
    ]);
    // source + → lamp X1: touches a live supply terminal → red
    let s = run(
      [
        { t: "wireClick", dev: "V1", term: 0 },
        { t: "wireClick", dev: "H1", term: 0 },
      ],
      base,
    );
    expect(s.wires[0].color).toBe("#d64545");
    // lamp X2 → source −: touches ground → black
    s = run(
      [
        { t: "wireClick", dev: "H1", term: 1 },
        { t: "wireClick", dev: "V1", term: 1 },
      ],
      s,
    );
    expect(s.wires[1].color).toBe("#2d3339");
    // relay → lamp: plain signal → no colour (default)
    s = run(
      [
        { t: "wireClick", dev: "S1", term: 0 },
        { t: "wireClick", dev: "H1", term: 0 },
      ],
      s,
    );
    expect(s.wires[2].color).toBeUndefined();
  });

  it("copy/paste carries bends along with the style", () => {
    const base = withDevs([
      dev("V1", "source", 0, 0),
      dev("H1", "lamp", 120, 0),
    ]);
    let s = run(
      [
        { t: "wireClick", dev: "V1", term: 0 },
        { t: "wireClick", dev: "H1", term: 0 },
      ],
      base,
    );
    const bends = [
      { x: 30, y: 40 },
      { x: 70, y: 40 },
    ];
    s = reducer(s, { t: "wireBends", id: s.wires[0].id, bends });
    s = reducer(s, { t: "wireCopy", id: s.wires[0].id });
    expect(s.wireClipboard?.bends).toEqual(bends);
    // second wire, then paste the full style+bends onto it
    s = reducer(s, { t: "wireClick", dev: "V1", term: 1 });
    s = reducer(s, { t: "wireClick", dev: "H1", term: 1 });
    s = reducer(s, { t: "wirePaste", id: s.wires[1].id });
    expect(s.wires[1].bends).toEqual(bends);
    expect(s.wires[1].color).toBe(s.wireClipboard?.color);
  });
});

describe("E6 LCD texts (optional field)", () => {
  const D1 = { id: "D1", type: "lcd16x2" as const, name: "LCD1", x: 0, y: 0, params: {} };
  it("serialize keeps screen text and parse round-trips it", () => {
    const out = serialize([D1], [], "T", undefined, undefined, { D1: ["Hello", "World"] });
    const res = parseAndValidate(out);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.doc.texts?.D1).toEqual(["Hello", "World"]);
  });
  it("rejects malformed texts", () => {
    const doc = JSON.parse(serialize([D1], [], "T"));
    doc.texts = { D1: ["only-one"] };
    const res = parseAndValidate(JSON.stringify(doc));
    expect(res.ok).toBe(false);
  });
  it("older files without texts still load", () => {
    const res = parseAndValidate(serialize([D1], [], "T"));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.doc.texts).toBeUndefined();
  });
});
