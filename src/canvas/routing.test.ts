import { describe, expect, it } from "vitest";
import {
  countCrossings,
  deviceRect,
  pathHitsRect,
  polylineLength,
  routeWire,
  segHitsRect,
  terminalPos,
  wirePath,
} from "./routing";

describe("routing geometry", () => {
  it("keeps terminals outside their own device body", () => {
    const d = { type: "relay", x: 100, y: 50 };
    const r = deviceRect(d);
    for (const t of [0, 1]) {
      const p = terminalPos(d, t);
      const outside =
        p.x < r.x || p.x > r.x + r.w || p.y < r.y || p.y > r.y + r.h;
      expect(outside).toBe(true);
    }
  });

  it("terminalPos honours rotation and flip", () => {
    expect(terminalPos({ type: "relay", x: 0, y: 0 }, 0)).toEqual({
      x: -30,
      y: 0,
    });
    expect(terminalPos({ type: "relay", x: 0, y: 0, rot: 180 }, 0)).toEqual({
      x: 30,
      y: 0,
    });
    expect(terminalPos({ type: "relay", x: 0, y: 0, flip: true }, 1)).toEqual({
      x: -30,
      y: 0,
    });
  });

  it("wirePath is straight by default and a polyline with bends", () => {
    expect(wirePath({ x: 0, y: 0 }, { x: 10, y: 5 })).toBe("M 0 0 L 10 5");
    expect(
      wirePath({ x: 0, y: 0 }, { x: 10, y: 0 }, [{ x: 5, y: 8 }]),
    ).toBe("M 0 0 L 5 8 L 10 0");
  });

  it("segment/rect hit test is border-inclusive", () => {
    const r = { x: 0, y: 0, w: 10, h: 10 };
    expect(segHitsRect({ x: -5, y: 5 }, { x: 15, y: 5 }, r)).toBe(true);
    expect(segHitsRect({ x: -5, y: -5 }, { x: -1, y: -1 }, r)).toBe(false);
    expect(pathHitsRect([{ x: 5, y: 15 }, { x: 5, y: 5 }], r)).toBe(true);
  });

  it("straight route when the path is clear", () => {
    const bends = routeWire(
      { x: 0, y: 0 },
      { x: 300, y: 0 },
      [{ x: 0, y: 100, w: 50, h: 50 }],
      [],
    );
    expect(bends).toEqual([]);
  });

  it("bends around a device standing in the way (all right angles)", () => {
    const pa = { x: 30, y: 0 };
    const pb = { x: 170, y: 0 };
    const obs = [deviceRect({ x: 100, y: 0 })];
    const bends = routeWire(pa, pb, obs, []);
    expect(bends.length).toBeGreaterThan(0);
    const pts = [pa, ...bends, pb];
    expect(pathHitsRect(pts, obs[0])).toBe(false);
    for (let i = 0; i < pts.length - 1; i++)
      expect(pts[i].x === pts[i + 1].x || pts[i].y === pts[i + 1].y).toBe(true);
    expect(polylineLength(pts)).toBeGreaterThan(140);
  });

  it("prefers corridors that cross fewer existing wires", () => {
    const pa = { x: 0, y: 0 };
    const pb = { x: 200, y: 0 };
    const obs = [deviceRect({ x: 100, y: 0 })]; // blocks the straight line
    const blocker = [{ x: 100, y: -80 }, { x: 100, y: -10 }]; // hits the TOP corridor
    const bends = routeWire(pa, pb, obs, [blocker]);
    const pts = [pa, ...bends, pb];
    expect(pathHitsRect(pts, obs[0])).toBe(false);
    expect(countCrossings(pts, [blocker])).toBe(0);
  });

  it("countCrossings ignores wires that share an endpoint", () => {
    const a = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    const b = [{ x: 0, y: 0 }, { x: 0, y: 100 }]; // same junction
    expect(countCrossings(a, [b])).toBe(0);
    const c = [{ x: 50, y: -50 }, { x: 50, y: 50 }];
    expect(countCrossings(a, [c])).toBe(1);
  });
});
