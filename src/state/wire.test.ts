import { describe, expect, it } from "vitest";
import type { Action, State, Wire } from "./store";
import { initial, reducer } from "./store";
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
