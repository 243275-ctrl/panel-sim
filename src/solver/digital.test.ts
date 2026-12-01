import { describe, expect, it } from "vitest";
import { simulate, type SolDevice, type SolWire } from "./solver";
import {
  combOut,
  evalComb,
  initDig,
  outTermsOf,
  truthRows,
  type DigState,
} from "./digital";

const D = (id: string, type: string, params: Record<string, number> = {}): SolDevice => ({
  id,
  type: type as SolDevice["type"],
  name: id,
  params,
});
const w = (id: string, ad: string, at: number, bd: string, bt: number): SolWire => ({
  id,
  a: { dev: ad, term: at },
  b: { dev: bd, term: bt },
});
const pairs = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];

describe("E2 combinational truth tables", () => {
  it("2-input gates follow their boolean functions", () => {
    expect(pairs.map((p) => combOut("and-gate", p)[0])).toEqual([0, 0, 0, 1]);
    expect(pairs.map((p) => combOut("or-gate", p)[0])).toEqual([0, 1, 1, 1]);
    expect(pairs.map((p) => combOut("xor-gate", p)[0])).toEqual([0, 1, 1, 0]);
    expect(pairs.map((p) => combOut("nand-gate", p)[0])).toEqual([1, 1, 1, 0]);
    expect(pairs.map((p) => combOut("nor-gate", p)[0])).toEqual([1, 0, 0, 0]);
    expect(combOut("not-gate", [0])[0]).toBe(1);
    expect(combOut("not-gate", [1])[0]).toBe(0);
  });

  it("half adder produces sum and carry", () => {
    expect(combOut("adder", [0, 0])).toEqual([0, 0]);
    expect(combOut("adder", [1, 0])).toEqual([1, 0]);
    expect(combOut("adder", [0, 1])).toEqual([1, 0]);
    expect(combOut("adder", [1, 1])).toEqual([0, 1]);
  });

  it("BCD decoder lights the right segments (common cathode)", () => {
    //0 → abcdef on, g off
    expect(combOut("decoder", [0, 0, 0, 0])).toEqual([1, 1, 1, 1, 1, 1, 0]);
    //9 (D0=1,D3=1) → a b c d f g on, e off (0x6f)
    expect(combOut("decoder", [1, 0, 0, 1])).toEqual([1, 1, 1, 1, 0, 1, 1]);
    //10..15 blank
    expect(combOut("decoder", [0, 1, 0, 1])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("truthRows enumerates every input combination", () => {
    expect(truthRows("and-gate")).toHaveLength(4);
    expect(truthRows("adder")).toHaveLength(4);
    expect(truthRows("decoder")).toHaveLength(16);
    expect(truthRows("not-gate")).toHaveLength(2);
  });

  it("Schmitt trigger latches inside the dead band", () => {
    const cell: DigState = { out: {}, prev: {} };
    const dev = [{ id: "X", type: "schmitt" }];
    const y = () => cell.out["X:1"] ?? 0;
    evalComb(dev, () => 5, cell); // ≥3 V → inverting output LOW
    expect(y()).toBe(0);
    evalComb(dev, () => 2.5, cell); // dead band → hold
    expect(y()).toBe(0);
    evalComb(dev, () => 1, cell); // ≤2 V → HIGH
    expect(y()).toBe(1);
    evalComb(dev, () => 2.5, cell); // hold HIGH
    expect(y()).toBe(1);
  });
});

describe("E2 integrated circuits", () => {
  it("AND gate lights the lamp only when both inputs are HIGH", () => {
    const devs = [D("V1", "source", { v: 5 }), D("G1", "and-gate"), D("H1", "lamp", { r: 100 })];
    const both = [
      w("w1", "V1", 1, "G1", 0),
      w("w2", "V1", 1, "G1", 1),
      w("w3", "G1", 2, "H1", 0),
      w("w4", "H1", 1, "V1", 0),
    ];
    const hi = simulate(devs, both, [], true);
    expect(hi.faults).toEqual([]);
    expect(hi.lit.has("H1")).toBe(true);
    expect(hi.readings.G1.tv?.[2]).toBeGreaterThan(2); // Rout‖lamp divider

    // B left floating (LOW) → output LOW
    const one = [w("w1", "V1", 1, "G1", 0), w("w3", "G1", 2, "H1", 0), w("w4", "H1", 1, "V1", 0)];
    const lo = simulate(devs, one, [], true);
    expect(lo.lit.has("H1")).toBe(false);
    expect(lo.readings.G1.tv?.[2]).toBeLessThan(1);
  });

  it("NAND gate inverts AND", () => {
    const devs = [D("V1", "source", { v: 5 }), D("G1", "nand-gate"), D("H1", "lamp", { r: 100 })];
    const both = [
      w("w1", "V1", 1, "G1", 0),
      w("w2", "V1", 1, "G1", 1),
      w("w3", "G1", 2, "H1", 0),
      w("w4", "H1", 1, "V1", 0),
    ];
    // both HIGH → Y LOW → lamp off
    expect(simulate(devs, both, [], true).lit.has("H1")).toBe(false);
    // only A HIGH → Y HIGH → lamp on
    const one = [w("w1", "V1", 1, "G1", 0), w("w3", "G1", 2, "H1", 0), w("w4", "H1", 1, "V1", 0)];
    expect(simulate(devs, one, [], true).lit.has("H1")).toBe(true);
  });

  it("D flip-flop samples D at the CLK rising edge", () => {
    const devs = [D("V1", "source", { v: 5 }), D("FF1", "d-ff"), D("H1", "lamp", { r: 100 })];
    const base = (clkToVPlus: boolean): SolWire[] => [
      w("wd", "V1", 1, "FF1", 0), // D ← HIGH
      clkToVPlus ? w("wc", "V1", 1, "FF1", 1) : w("wc", "V1", 0, "FF1", 1), // CLK
      w("wq", "FF1", 2, "H1", 0), // Q → lamp
      w("wh", "H1", 1, "V1", 0),
    ];
    const r1 = simulate(devs, base(false), [], true); // CLK low — no edge
    expect(r1.lit.has("H1")).toBe(false);
    const r2 = simulate(devs, base(true), [], true, { dig: r1.dig! }); // rising edge
    expect(r2.dig!.out["FF1:2"]).toBe(1);
    expect(r2.lit.has("H1")).toBe(true);
    const r3 = simulate(devs, base(true), [], true, { dig: r2.dig! }); // still high — hold
    expect(r3.dig!.out["FF1:2"]).toBe(1);
    expect(r3.lit.has("H1")).toBe(true);
  });

  it("JK flip-flop toggles when J=K=1", () => {
    const devs = [D("V1", "source", { v: 5 }), D("FF1", "jk-ff")];
    const wires = (clkHi: boolean): SolWire[] => [
      w("wj", "V1", 1, "FF1", 0),
      w("wk", "V1", 1, "FF1", 1),
      clkHi ? w("wc", "V1", 1, "FF1", 2) : w("wc", "V1", 0, "FF1", 2),
    ];
    let dig = simulate(devs, wires(false), [], true).dig;
    dig = simulate(devs, wires(true), [], true, { dig: dig }).dig; // edge1: Q=1
    expect(dig!.out["FF1:3"]).toBe(1);
    dig = simulate(devs, wires(false), [], true, { dig: dig }).dig;
    dig = simulate(devs, wires(true), [], true, { dig: dig }).dig; // edge2: toggle →0
    expect(dig!.out["FF1:3"]).toBe(0);
    expect(dig!.out["FF1:4"]).toBe(1); // Q'
  });

  it("4-bit counter counts CLK pulses (Q0..Q3)", () => {
    const devs = [D("V1", "source", { v: 5 }), D("CT1", "counter")];
    const wires = (clkHi: boolean): SolWire[] => [
      clkHi ? w("wc", "V1", 1, "CT1", 0) : w("wc", "V1", 0, "CT1", 0),
    ];
    let dig = simulate(devs, wires(false), [], true).dig;
    const pulse = (d: DigState | undefined) =>
      simulate(devs, wires(true), [], true, { dig: d }).dig;
    const fall = (d: DigState | undefined) =>
      simulate(devs, wires(false), [], true, { dig: d }).dig;
    dig = pulse(dig); // count1 → Q0=1
    expect(dig!.out["CT1:2"]).toBe(1);
    expect(dig!.out["CT1:3"]).toBe(0);
    dig = fall(dig);
    dig = pulse(dig); // count2 → Q1=1, Q0=0
    expect(dig!.out["CT1:2"]).toBe(0);
    expect(dig!.out["CT1:3"]).toBe(1);
    dig = fall(dig);
    dig = pulse(dig); // count3 → Q1=1, Q0=1
    expect(dig!.out["CT1:2"]).toBe(1);
    expect(dig!.out["CT1:3"]).toBe(1);
  });

  it("SR latch is level-sensitive (no clock)", () => {
    const devs = [D("V1", "source", { v: 5 }), D("L1", "sr-latch")];
    const set = [w("ws", "V1", 1, "L1", 0)]; // S HIGH, R floating
    let dig = simulate(devs, set, [], true).dig;
    expect(dig!.out["L1:2"]).toBe(1);
    // S released — Q holds
    dig = simulate(devs, [], [], true, { dig: dig }).dig;
    expect(dig!.out["L1:2"]).toBe(1);
    // R HIGH → reset
    const rst = [w("wr", "V1", 1, "L1", 1)];
    dig = simulate(devs, rst, [], true, { dig: dig }).dig;
    expect(dig!.out["L1:2"]).toBe(0);
    expect(dig!.out["L1:3"]).toBe(1);
  });

  it("shift register shifts SER into Q0", () => {
    const devs = [D("V1", "source", { v: 5 }), D("SH1", "shift-reg")];
    const wires = (clkHi: boolean, serHi: boolean): SolWire[] => [
      clkHi ? w("wc", "V1", 1, "SH1", 0) : w("wc", "V1", 0, "SH1", 0),
      ...(serHi ? [w("ws", "V1", 1, "SH1", 1)] : []),
    ];
    let dig = simulate(devs, wires(false, false), [], true).dig;
    dig = simulate(devs, wires(false, true), [], true, { dig }).dig; // SER=1
    dig = simulate(devs, wires(true, true), [], true, { dig }).dig; // shift in1
    expect(dig!.out["SH1:2"]).toBe(1);
    dig = simulate(devs, wires(false, false), [], true, { dig }).dig; // SER=0
    dig = simulate(devs, wires(true, false), [], true, { dig }).dig; // shift: Q1←1, Q0←0
    expect(dig!.out["SH1:2"]).toBe(0);
    expect(dig!.out["SH1:3"]).toBe(1);
  });

  it("outputs appear as real voltages (logic-high IS a source)", () => {
    const devs = [D("V1", "source", { v: 5 }), D("G1", "not-gate"), D("H1", "lamp", { r: 100 })];
    const wires = (aToPlus: boolean): SolWire[] => [
      aToPlus ? w("wa", "V1", 1, "G1", 0) : w("wa", "V1", 0, "G1", 0),
      w("wy", "G1", 1, "H1", 0), // Y must be wired to be measurable
      w("wh", "H1", 1, "V1", 0),
    ];
    // A HIGH → Y LOW → lamp off, Y ≈0 V
    const rH = simulate(devs, wires(true), [], true);
    expect(rH.lit.has("H1")).toBe(false);
    expect(rH.readings.G1.tv?.[1]).toBeLessThan(1);
    // A LOW → Y HIGH → lamp on, Y =5 V through Rout‖lamp divider
    const rL = simulate(devs, wires(false), [], true);
    expect(rL.lit.has("H1")).toBe(true);
    expect(rL.readings.G1.tv?.[1]).toBeGreaterThan(1.5);
  });

  it("wiring an unmodelled logic type does not fault", () => {
    const devs = [D("V1", "source", { v: 5 }), D("G1", "xor-gate")];
    const r = simulate(
      devs,
      [w("w1", "V1", 1, "G1", 0), w("w2", "V1", 0, "G1", 1)],
      [],
      true,
    );
    expect(r.faults).toEqual([]);
    expect(outTermsOf("xor-gate")).toEqual([2]);
    expect(initDig(devs).out["G1:2"]).toBe(0);
  });
});
