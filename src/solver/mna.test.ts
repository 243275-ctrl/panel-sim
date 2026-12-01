import { describe, expect, it } from "vitest";
import { simulate, type SolDevice, type SolWire } from "./solver";
import { resistanceOf } from "./mna";

const V = (v = 24): SolDevice => ({ id: "V1", type: "source", name: "V1", params: { v } });
const R = (id: string, r: number): SolDevice => ({ id, type: "resistor", name: id, params: { r } });
const H = (id = "H1", r = 100): SolDevice => ({ id, type: "lamp", name: id, params: { r } });
const w = (id: string, ad: string, at: number, bd: string, bt: number): SolWire => ({
  id,
  a: { dev: ad, term: at },
  b: { dev: bd, term: bt },
});

describe("M2 nodal analysis", () => {
  it("solves a series voltage divider", () => {
    const r1 = R("R1", 100);
    const r2 = R("R2", 100);
    const wires = [w("w1", "V1", 1, "R1", 0), w("w2", "R1", 1, "R2", 0), w("w3", "R2", 1, "V1", 0)];
    const res = simulate([V(), r1, r2], wires, [], true);
    expect(res.closed).toBe(true);
    expect(res.faults).toEqual([]);
    expect(res.readings.R1.v).toBeCloseTo(12, 6);
    expect(res.readings.R1.i).toBeCloseTo(0.12, 6);
    expect(res.readings.R2.v).toBeCloseTo(12, 6);
    expect(res.readings.V1.i).toBeCloseTo(0.12, 6);
    expect(res.current).toBeCloseTo(0.12, 6);
  });

  it("solves parallel branches (each sees full voltage)", () => {
    const r1 = R("R1", 100);
    const r2 = R("R2", 100);
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "V1", 1, "R2", 0),
      w("w3", "R1", 1, "V1", 0),
      w("w4", "R2", 1, "V1", 0),
    ];
    const res = simulate([V(), r1, r2], wires, [], true);
    expect(res.readings.R1.i).toBeCloseTo(0.24, 6);
    expect(res.readings.R2.i).toBeCloseTo(0.24, 6);
    expect(res.readings.V1.i).toBeCloseTo(0.48, 6);
    expect(res.lit.size).toBe(0);
  });

  it("voltmeter in parallel reads the branch voltage", () => {
    const r1 = R("R1", 100);
    const r2 = R("R2", 100);
    const vm: SolDevice = { id: "PV1", type: "voltmeter", name: "PV1", params: {} };
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "R1", 1, "R2", 0),
      w("w3", "R2", 1, "V1", 0),
      w("w4", "PV1", 0, "R2", 0),
      w("w5", "PV1", 1, "R2", 1),
    ];
    const res = simulate([V(), r1, r2, vm], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.readings.PV1.v).toBeCloseTo(12, 1); // 1 MΩ bleeds almost nothing
    expect(res.current).toBeCloseTo(0.12, 3);
  });

  it("ammeter in series carries the loop current", () => {
    const am: SolDevice = { id: "PA1", type: "ammeter", name: "PA1", params: {} };
    const lamp = H();
    const wires = [w("w1", "V1", 1, "PA1", 0), w("w2", "PA1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const res = simulate([V(), am, lamp], wires, [], true);
    expect(res.lit.has("H1")).toBe(true);
    expect(res.current).toBeCloseTo(0.24, 2);
    expect(res.readings.PA1.i).toBeCloseTo(res.current, 6);
    expect(res.readings.H1.v).toBeGreaterThan(23.9);
  });

  it("NC button conducts until it is held", () => {
    const nc: SolDevice = { id: "S1", type: "button-nc", name: "S1", params: {} };
    const lamp = H();
    const wires = [w("w1", "V1", 1, "S1", 0), w("w2", "S1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const on = simulate([V(), nc, lamp], wires, [], true);
    expect(on.closed).toBe(true);
    expect(on.lit.has("H1")).toBe(true);
    expect(on.current).toBeCloseTo(0.24, 6);
    const off = simulate([V(), nc, lamp], wires, ["S1"], true);
    expect(off.closed).toBe(false);
    expect(off.lit.size).toBe(0);
    expect(off.current).toBe(0);
    expect(off.readings.H1.v).toBeCloseTo(0, 9);
  });

  it("battery powers a resistive loop", () => {
    const bat: SolDevice = { id: "BT1", type: "battery", name: "BT1", params: {} };
    const r1 = R("R1", 100);
    const wires = [w("w1", "BT1", 1, "R1", 0), w("w2", "R1", 1, "BT1", 0)];
    const res = simulate([bat, r1], wires, [], true);
    expect(res.closed).toBe(true);
    expect(res.readings.BT1.i).toBeCloseTo(0.24, 6);
    expect(res.readings.R1.v).toBeCloseTo(24, 6);
  });

  it("ground anchors the reference node", () => {
    const gnd: SolDevice = { id: "PE1", type: "ground", name: "PE1", params: {} };
    const lamp = H();
    const wires = [w("w1", "V1", 1, "H1", 0), w("w2", "H1", 1, "PE1", 0), w("w3", "PE1", 1, "V1", 0)];
    const res = simulate([V(), gnd, lamp], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.readings.H1.v).toBeCloseTo(24, 6);
    expect(res.readings.V1.i).toBeCloseTo(0.24, 6);
  });

  it("reports conflicting ideal sources as singular", () => {
    const v2: SolDevice = { id: "V2", type: "source", name: "V2", params: { v: 12 } };
    const r1 = R("R1", 100);
    const wires = [
      w("w1", "V1", 1, "V2", 1),
      w("w2", "V1", 0, "V2", 0),
      w("w3", "V1", 1, "R1", 0),
      w("w4", "R1", 1, "V1", 0),
    ];
    const res = simulate([V(), v2, r1], wires, [], true);
    expect(res.faults.some((f) => f.includes("conflicting"))).toBe(true);
    expect(res.current).toBe(0);
  });

  it("a voltmeter alone is a legal (tiny) load, not a short", () => {
    const vm: SolDevice = { id: "PV1", type: "voltmeter", name: "PV1", params: {} };
    const wires = [w("w1", "V1", 1, "PV1", 0), w("w2", "PV1", 1, "V1", 0)];
    const res = simulate([V(), vm], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.closed).toBe(true);
    expect(res.readings.PV1.v).toBeCloseTo(24, 6);
    expect(res.current).toBeCloseTo(0.000024, 9);
  });

  it("open loop still reports zero readings for the load", () => {
    const s: SolDevice = { id: "S1", type: "button", name: "S1", params: {} };
    const lamp = H();
    const wires = [w("w1", "V1", 1, "S1", 0), w("w2", "S1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const res = simulate([V(), s, lamp], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.current).toBe(0);
    expect(res.readings.H1.v).toBeCloseTo(0, 9);
    expect(res.readings.V1.i).toBeCloseTo(0, 9);
    expect(res.lit.size).toBe(0);
  });
});

// ---- E1: nonlinear diodes/zener + C/L companions + real-cell sources ----
describe("E1 nonlinear & transient", () => {
  const D = (id: string, type: "diode" | "zener", params: Record<string, number> = {}): SolDevice => ({
    id,
    type,
    name: id,
    params,
  });

  it("silicon diode conducts forward with ~0.7 V drop", () => {
    const diode = D("D1", "diode", { vf: 0.7 });
    const r = R("R1", 100);
    // V1.1 → D1.0(A) … D1.1(K) → R1 → V1.0
    const wires = [
      w("w1", "V1", 1, "D1", 0),
      w("w2", "D1", 1, "R1", 0),
      w("w3", "R1", 1, "V1", 0),
    ];
    const res = simulate([V(5), diode, r], wires, [], true);
    expect(res.closed).toBe(true);
    expect(res.faults).toEqual([]);
    // i = (5 −0.7) / (100 +0.5)
    expect(res.readings.R1.i).toBeCloseTo(4.3 / 100.5, 4);
    expect(res.readings.D1.v).toBeCloseTo(0.7 + res.readings.R1.i * 0.5, 3);
    expect(res.readings.D1.i).toBeCloseTo(res.readings.R1.i, 4);
  });

  it("diode blocks reverse current (off state ≈ open)", () => {
    const diode = D("D1", "diode");
    const r = R("R1", 100);
    // reverse: high side reaches the CATHODE, anode sits on the low side
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "R1", 1, "D1", 1),
      w("w3", "D1", 0, "V1", 0),
    ];
    const res = simulate([V(5), diode, r], wires, [], true);
    expect(res.readings.R1.i).toBeLessThan(1e-4);
    expect(res.readings.D1.i).toBeLessThan(1e-4);
    // reverse voltage sits across the diode (1e7 bleed)
    expect(res.readings.D1.v).toBeLessThan(-4.9);
  });

  it("zener breaks down in reverse at its Z voltage", () => {
    const z = D("ZD1", "zener", { vz: 5.1 });
    const r = R("R1", 100);
    //10 V source reversed across the zener → clamps at ~5.1 V, current flows
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "R1", 1, "ZD1", 1), // cathode to the high side via R
      w("w3", "ZD1", 0, "V1", 0), // anode to the low side
    ];
    const res = simulate([V(10), z, r], wires, [], true);
    expect(res.readings.R1.i).toBeGreaterThan(0.04);
    // v(term0 −term1) = anode − cathode ≈ −5.1 −i·0.5
    expect(res.readings.ZD1.v).toBeLessThan(-5);
    expect(res.readings.ZD1.v).toBeGreaterThan(-5.6);
  });

  it("lemon cell delivers through its internal resistance", () => {
    const lemon: SolDevice = { id: "CEL1", type: "lemon", name: "CEL1", params: {} };
    const r = R("R1", 100);
    const wires = [w("w1", "CEL1", 1, "R1", 0), w("w2", "R1", 1, "CEL1", 0)];
    const res = simulate([lemon, r], wires, [], true);
    expect(res.faults).toEqual([]);
    // i =0.9 / (250 +100)
    expect(res.readings.R1.i).toBeCloseTo(0.9 / 350, 5);
    // terminal voltage droops below EMF under load
    expect(res.readings.CEL1.v).toBeLessThan(0.9);
    expect(res.readings.CEL1.v).toBeGreaterThan(0.2);
  });

  it("capacitor companion: charges then blocks DC", async () => {
    const cap: SolDevice = { id: "C1", type: "capacitor", name: "C1", params: { c: 100 } };
    const r = R("R1", 1000);
    const wires = [w("w1", "V1", 1, "R1", 0), w("w2", "R1", 1, "C1", 0), w("w3", "C1", 1, "V1", 0)];
    // fresh history (vc =0): current ≈ E / (R + dt/C)
    const h0 = { C1: { vc: 0 } };
    // without history the capacitor is the legacy DC open
    const res0 = simulate([V(10), cap, r], wires, [], true, {});
    expect(res0.readings.R1.i).toBeLessThan(1e-6);
    // explicit hist path via solveNodal
    const { solveNodal } = await import("./mna");
    const s0 = solveNodal([V(10), cap, r], wires, [], true, { hist: h0 });
    expect(s0.ok).toBe(true);
    const g = (100e-6) / 0.15; // S
    expect(s0.readings.R1.i).toBeCloseTo(10 / (1000 + 1 / g), 4);
    // one Euler step from vc=0: cap sees the R/Rc divider →6 V
    expect(s0.state?.C1.vc).toBeCloseTo(6, 3);
    // charged history (vc ≈10): effectively open
    const s1 = solveNodal([V(10), cap, r], wires, [], true, { hist: { C1: { vc: 9.99 } } });
    expect(Math.abs(s1.readings.R1.i)).toBeLessThan(1e-4);
  });

  it("inductor companion ramps current from its history", async () => {
    const ind: SolDevice = { id: "L1", type: "inductor", name: "L1", params: { l: 0.1 } };
    const r = R("R1", 100);
    const wires = [w("w1", "V1", 1, "L1", 0), w("w2", "L1", 1, "R1", 0), w("w3", "R1", 1, "V1", 0)];
    const { solveNodal } = await import("./mna");
    const s0 = solveNodal([V(10), ind, r], wires, [], true, { hist: { L1: { il: 0 } } });
    expect(s0.ok).toBe(true);
    const g = 0.15 / 0.1; // dt/L
    expect(s0.readings.R1.i).toBeCloseTo(10 / (100 + 1 / g), 4);
    expect(s0.state?.L1.il).toBeGreaterThan(0.05);
    // next step: current keeps rising but stays bounded by Ohm
    const s1 = solveNodal([V(10), ind, r], wires, [], true, { hist: { L1: { il: s0.state!.L1.il! } } });
    expect(s1.readings.R1.i).toBeGreaterThan(s0.readings.R1.i);
    expect(s1.readings.R1.i).toBeLessThan(0.11);
  });
});

// ---- E3: live §2 inputs (params drive electrical behaviour) ----
describe("E3 live inputs", () => {
  const sw = (type: string, params: Record<string, number>): SolDevice => ({
    id: "X1",
    type: type as SolDevice["type"],
    name: "X1",
    params,
  });

  it("LDR resistance tracks the light level", () => {
    const dark = resistanceOf(sw("ldr", { lux: 0 }))!;
    const lit = resistanceOf(sw("ldr", { lux: 100 }))!;
    expect(dark).toBeGreaterThan(900_000);
    expect(lit).toBeLessThan(11_000);
    expect(lit).toBeLessThan(dark);
  });

  it("slide switch closes its loop when flipped on", () => {
    const lamp = H();
    const slide = sw("slide-switch", { on: 1 });
    const wires = [w("w1", "V1", 1, "X1", 0), w("w2", "X1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const on = simulate([V(24), slide, lamp], wires, [], true);
    expect(on.closed).toBe(true);
    expect(on.lit.has("H1")).toBe(true);
    const off = simulate([V(24), { ...slide, params: { on: 0 } }, lamp], wires, [], true);
    expect(off.closed).toBe(false);
    expect(off.lit.has("H1")).toBe(false);
  });

  it("NC tilt switch rests closed and opens when tilted", () => {
    const lamp = H();
    const tilt = sw("tilt-switch-2", { tilt: 0 });
    const wires = [w("w1", "V1", 1, "X1", 0), w("w2", "X1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const rest = simulate([V(24), tilt, lamp], wires, [], true);
    expect(rest.lit.has("H1")).toBe(true);
    const tilted = simulate([V(24), { ...tilt, params: { tilt: 1 } }, lamp], wires, [], true);
    expect(tilted.lit.has("H1")).toBe(false);
  });

  it("ultrasonic triggers below its distance setpoint", () => {
    const lamp = H();
    const us = sw("ultrasonic", { dist: 10, sp: 20 });
    const wires = [w("w1", "V1", 1, "X1", 0), w("w2", "X1", 1, "H1", 0), w("w3", "H1", 1, "V1", 0)];
    const near = simulate([V(24), us, lamp], wires, [], true);
    expect(near.lit.has("H1")).toBe(true);
    const far = simulate([V(24), { ...us, params: { dist: 80, sp: 20 } }, lamp], wires, [], true);
    expect(far.lit.has("H1")).toBe(false);
  });

  it("DIP switch poles bridge their own terminal pairs", () => {
    const lamp = H();
    const dip: SolDevice = { id: "SW1", type: "dip-switch", name: "SW1", params: { d1: 0, d2: 1, d3: 0 } };
    // loop through pole2 (terms2,3)
    const wires = [
      w("w1", "V1", 1, "SW1", 2),
      w("w2", "SW1", 3, "H1", 0),
      w("w3", "H1", 1, "V1", 0),
    ];
    const res = simulate([V(24), dip, lamp], wires, [], true);
    expect(res.closed).toBe(true);
    expect(res.lit.has("H1")).toBe(true);
    // pole1 open → its pair does not bridge
    expect(res.readings.SW1.tv).toHaveLength(6);
  });

  it("keypad bridges the pressed key's row and column", () => {
    const lamp = H();
    const kp: SolDevice = { id: "KP1", type: "keypad-4x4", name: "KP1", params: { key: 6 } }; // row1, col2
    const wires = [
      w("w1", "V1", 1, "KP1", 1), // row2 (index1)
      w("w2", "KP1", 6, "H1", 0), // col3 (index6)
      w("w3", "H1", 1, "V1", 0),
    ];
    const pressed = simulate([V(24), kp, lamp], wires, [], true);
    expect(pressed.closed).toBe(true);
    expect(pressed.lit.has("H1")).toBe(true);
    const idle = simulate([V(24), { ...kp, params: { key: -1 } }, lamp], wires, [], true);
    expect(idle.closed).toBe(false);
    expect(idle.lit.has("H1")).toBe(false);
  });
});

// ---- E6: §3 outputs — light, motion, displays ----
describe("E6 outputs", () => {
  const D = (id: string, type: SolDevice["type"], params: Record<string, number> = {}): SolDevice => ({
    id,
    type,
    name: id,
    params,
  });

  it("LED conducts forward, lights, and reports ~20 mA", () => {
    const led = D("LED1", "led", { vf: 2 });
    const r = R("R1", 100);
    const wires = [
      w("w1", "V1", 1, "LED1", 0),
      w("w2", "LED1", 1, "R1", 0),
      w("w3", "R1", 1, "V1", 0),
    ];
    const res = simulate([V(5), led, r], wires, [], true);
    expect(res.closed).toBe(true);
    expect(res.lit.has("LED1")).toBe(true);
    // i = (5 −2) /100.5
    expect(res.readings.LED1.i).toBeCloseTo(3 / 100.5, 4);
  });

  it("LED blocks reverse bias (not lit)", () => {
    const led = D("LED1", "led", { vf: 2 });
    const r = R("R1", 100);
    // cathode to the high side
    const wires = [
      w("w1", "V1", 1, "LED1", 1),
      w("w2", "LED1", 0, "R1", 0),
      w("w3", "R1", 1, "V1", 0),
    ];
    const res = simulate([V(5), led, r], wires, [], true);
    expect(res.lit.has("LED1")).toBe(false);
    expect(Math.abs(res.readings.LED1.i)).toBeLessThan(1e-5);
  });

  it("RGB LED lights only the driven channel (common cathode)", () => {
    const rgb = D("RGB1", "rgb-led");
    const r = R("R1", 220);
    // R anode via resistor to +5 V; G/B anodes to GND; CC to GND
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "R1", 1, "RGB1", 0),
      w("w3", "RGB1", 3, "V1", 0),
      w("w4", "RGB1", 1, "V1", 0),
      w("w5", "RGB1", 2, "V1", 0),
    ];
    const res = simulate([V(5), rgb, r], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.lit.has("RGB1")).toBe(true);
    expect(res.channels?.RGB1).toEqual([true, false, false]);
  });

  it("7-segment lights driven segments through PWL channels", () => {
    const seg = D("SEG1", "seg7");
    const r = R("R1", 330);
    // segment a (term0) via resistor to +5 V; CC1 (term8) to GND; others idle
    const wires = [
      w("w1", "V1", 1, "R1", 0),
      w("w2", "R1", 1, "SEG1", 0),
      w("w3", "SEG1", 8, "V1", 0),
    ];
    const res = simulate([V(5), seg, r], wires, [], true);
    expect(res.faults).toEqual([]);
    expect(res.lit.has("SEG1")).toBe(true);
    const ch = res.channels?.SEG1 ?? [];
    expect(ch[0]).toBe(true);
    expect(ch.slice(1, 7).every((c) => !c)).toBe(true);
    // CC1 ↔ CC2 are tied inside the device
    expect(res.readings.SEG1.tv?.[9]).toBeCloseTo(res.readings.SEG1.tv?.[8] ?? -1, 6);
  });

  it("NeoPixel powers its rail and ties DIN to DOUT", () => {
    const np = D("NP1", "neopixel", { hue: 120 });
    const wires = [w("w1", "V1", 1, "NP1", 0), w("w2", "NP1", 1, "V1", 0)];
    const res = simulate([V(5), np], wires, [], true);
    expect(res.lit.has("NP1")).toBe(true);
    // data pass-through: DIN (term2) sits on the same node as DOUT (term3)
    expect(res.readings.NP1.tv?.[3]).toBeCloseTo(res.readings.NP1.tv?.[2] ?? -1, 6);
  });

  it("IR remote only sources power while its button is pressed", () => {
    const remote = D("IR1", "ir-remote", { btn: 0, v: 3 });
    const lamp = H();
    const wires = [w("w1", "IR1", 1, "H1", 0), w("w2", "H1", 1, "IR1", 0)];
    const off = simulate([remote, lamp], wires, [], true);
    expect(off.lit.has("H1")).toBe(false);
    expect(Math.abs(off.readings.H1.i ?? 0)).toBeLessThan(1e-4);
    const on = simulate([{ ...remote, params: { btn: 1, v: 3 } }, lamp], wires, [], true);
    expect(on.lit.has("H1")).toBe(true);
    expect(on.readings.H1.i).toBeGreaterThan(0.01);
  });

  it("bulb and servo light on their supply voltage", () => {
    const bulb = D("BULB1", "bulb", { w: 40 });
    const bw = [w("w1", "V1", 1, "BULB1", 0), w("w2", "BULB1", 1, "V1", 0)];
    const b = simulate([V(24), bulb], bw, [], true);
    expect(b.lit.has("BULB1")).toBe(true);
    expect(b.readings.BULB1.i).toBeCloseTo(24 / (24 * 24 / 40), 3);

    const srv = D("SV1", "servo", { angle: 45 });
    const sw = [w("w1", "V1", 1, "SV1", 0), w("w2", "SV1", 1, "V1", 0), w("w3", "SV1", 2, "V1", 0)];
    const s = simulate([V(5), srv], sw, [], true);
    expect(s.faults).toEqual([]);
    expect(s.lit.has("SV1")).toBe(true);
  });

  it("motors spin with voltage — DC, gearmotor and encoder", () => {
    for (const type of ["motor-dc", "gearmotor", "motor-encoder"] as const) {
      const m = D("M1", type);
      const wires = [w("w1", "V1", 1, "M1", 0), w("w2", "M1", 1, "V1", 0)];
      const res = simulate([V(24), m], wires, [], true);
      expect(res.spin.has("M1"), type).toBe(true);
    }
  });

  it("LCD backlight lights on5 V and buzzer finally buzzes", () => {
    const lcd = D("LCD1", "lcd16x2");
    // VDD (term1) to +5 V, VSS (term0) to ground
    const l = simulate([V(5), lcd], [w("w1", "V1", 1, "LCD1", 1), w("w2", "LCD1", 0, "V1", 0)], [], true);
    expect(l.lit.has("LCD1")).toBe(true);

    const bz = D("BZ1", "buzzer");
    const b = simulate([V(24), bz], [w("w1", "V1", 1, "BZ1", 0), w("w2", "BZ1", 1, "V1", 0)], [], true);
    expect(b.lit.has("BZ1")).toBe(true);
  });
});

// ---- E5: breadboards — real tie strips, rails, channels ----
describe("E5 breadboards", () => {
  const BB = (): SolDevice => ({ id: "BB1", type: "breadboard-full", name: "BB1", params: {} });
  // term scheme (full): signal r*10+c (r0-based, c0-4=a-e top,5-9=f-j),
  // rails base300: top+300-329, top−330-359, bottom+360-389, bottom−390-419
  const loop = (fromTerm: number, toTerm: number): SolWire[] => [
    w("w1", "V1", 1, "BB1", fromTerm),
    w("w2", "BB1", toTerm, "H1", 0),
    w("w3", "H1", 1, "V1", 0),
  ];

  it("holes in the same5-hole strip are one node", () => {
    // a5 (term40) and c5 (term42) share strip row5 top bank
    const res = simulate([V(24), BB(), H()], loop(40, 42), [], true);
    expect(res.faults).toEqual([]);
    expect(res.lit.has("H1")).toBe(true);
  });

  it("holes in different rows are isolated", () => {
    // a5 (term40) powered, lamp on b1 (term1) — different strips
    const res = simulate([V(24), BB(), H()], loop(40, 1), [], true);
    expect(res.lit.has("H1")).toBe(false);
  });

  it("the centre channel splits a–e from f–j", () => {
    // a5 (term40, top bank) vs f5 (term45, bottom bank) — same row, other side
    const res = simulate([V(24), BB(), H()], loop(40, 45), [], true);
    expect(res.lit.has("H1")).toBe(false);
  });

  it("power rails run the full length but stay polarised", () => {
    // top+ rail: term300 (row1) ↔ term329 (row30) — one node
    const res = simulate([V(24), BB(), H()], loop(300, 329), [], true);
    expect(res.lit.has("H1")).toBe(true);
    // top+ (300) vs top− (330) — never connected
    const pol = simulate([V(24), BB(), H()], loop(300, 330), [], true);
    expect(pol.lit.has("H1")).toBe(false);
  });

  it("unwired holes never fault and the matrix stays small", () => {
    // only2 of420 holes wired — no dangling faults, solve succeeds
    const res = simulate([V(24), BB(), H()], loop(40, 42), [], true);
    expect(res.faults).toEqual([]);
    expect(res.readings.H1.i).toBeGreaterThan(0.1);
    expect(res.readings.BB1.tv?.length).toBe(420);
    // unwired holes report0 V (never registered as nodes)
    expect(res.readings.BB1.tv?.[100]).toBe(0);
  });

  it("half and mini boards follow their own grids", () => {
    const half = (): SolDevice => ({ id: "BB1", type: "breadboard-half", name: "BB1", params: {} });
    // half:15 rows → signal150, rails base150 (top+150-164)
    const res = simulate([V(24), half(), H()], loop(0, 2), [], true); // a1,c1 same strip
    expect(res.lit.has("H1")).toBe(true);
    const rail = simulate([V(24), half(), H()], loop(150, 164), [], true); // top+ ends
    expect(rail.lit.has("H1")).toBe(true);
    const mini = (): SolDevice => ({ id: "BB1", type: "breadboard-mini", name: "BB1", params: {} });
    const m = simulate([V(24), mini(), H()], loop(0, 2), [], true);
    expect(m.lit.has("H1")).toBe(true);
    expect(m.faults).toEqual([]);
  });
});
