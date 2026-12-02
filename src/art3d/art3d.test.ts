import { bbHolePos, isBreadboard } from "../data/breadboard";
import { pinLocal } from "../data/pins";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  buildDeviceGroup,
  hasModel3d,
  MODELED_TYPES,
  resistorBands,
  type GlDevice,
} from "./index";
import { terminalPos } from "../canvas/routing";

const dev = (
  type: string,
  rot?: number,
  flip?: boolean,
): GlDevice => ({
  id: "d1",
  type,
  x: 100,
  y: 50,
  rot: rot as GlDevice["rot"],
  flip,
  lit: true,
  pressed: false,
  energized: false,
  params: { r: 100, v: 24 },
});

describe("art3d models (§14)", () => {
  it("ships exactly the P1 flagship set", () => {
    expect([...MODELED_TYPES].sort()).toEqual([

      "adder",
      "ambient-light",
      "and-gate",
      "battery-1.5v",
      "battery-9v",
      "battery-aa",
      "battery-aaa",
      "breadboard-full",
      "breadboard-half",
      "breadboard-mini",
      "bulb",
      "button",
      "cap-polar",
      "coin-cell",
      "contactor",
      "counter",
      "d-ff",
      "decoder",
      "diode",
      "dip-switch",
      "flex-sensor",
      "force-sensor",
      "gas-sensor",
      "gearmotor",
      "header-8",
      "ir-remote",
      "ir-sensor",
      "jk-ff",
      "johnson",
      "jumper",
      "keypad-4x4",
      "lamp",
      "lcd16x2",
      "ldr",
      "led",
      "lemon",
      "motor-encoder",
      "nand-gate",
      "neopixel",
      "neopixel-strip",
      "nor-gate",
      "not-gate",
      "or-gate",
      "photodiode",
      "pir",
      "plc",
      "potato",
      "potentiometer",
      "relay",
      "resistor",
      "rgb-led",
      "schmitt",
      "seg7",
      "selector",
      "servo",
      "shift-reg",
      "slide-switch",
      "source",
      "sr-latch",
      "terminal-block",
      "tilt-switch",
      "tilt-switch-2",
      "tmp36",
      "transformer-1p",
      "ultrasonic",
      "usb-a",
      "vfd",
      "xor-gate",
      "zener"
    ]);
    expect(hasModel3d("resistor")).toBe(true);
    expect(hasModel3d("plc")).toBe(true);
    expect(hasModel3d("multimeter")).toBe(false);
  });

  it("model geometry is finite and non-degenerate for every type × transform", () => {
    for (const type of MODELED_TYPES) {
      for (const rot of [0, 90, 180, 270]) {
        for (const flip of [false, true]) {
          const g = buildDeviceGroup(dev(type, rot, flip));
          g.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(g);
          expect(Number.isFinite(box.min.x), `${type} bbox`).toBe(true);
          expect(box.isEmpty(), `${type} empty bbox`).toBe(false);
          expect(box.max.z - box.min.z).toBeGreaterThan(1);
        }
      }
    }
  });

  it("terminal studs land exactly on terminalPos for all rotations/flips", () => {
    for (const type of MODELED_TYPES) {
      for (const rot of [0, 90, 180, 270]) {
        for (const flip of [false, true]) {
          const d = dev(type, rot, flip);
          const g = buildDeviceGroup(d);
          g.updateMatrixWorld(true);
          const sx = flip ? -1 : 1;
          for (const t of [0, 1]) {
            // breadboard terminals are HOLES inside the body, not side studs
            const base = isBreadboard(type)
              ? bbHolePos(type, t)
              : (pinLocal(type, t) ?? { x: t === 0 ? -30 : 30, y: 0 });
            const local = new THREE.Vector3(base.x * sx, base.y, 0);
            const world = local.applyMatrix4(g.matrixWorld);
            const want = terminalPos(
              { type, x: d.x, y: d.y, rot, flip },
              t,
            );
            expect(Math.abs(world.x - want.x), `${type} rot${rot} flip${flip} t${t} x`).toBeLessThan(0.001);
            expect(Math.abs(world.y - want.y), `${type} rot${rot} flip${flip} t${t} y`).toBeLessThan(0.001);
          }
        }
      }
    }
  });

  it("resistor bands encode the value (4-band code)", () => {
    expect(resistorBands(100)).toHaveLength(4);
    expect(resistorBands(100)).toEqual(resistorBands(100));
    //100 Ω = brown, black, brown (10 ×10)
    expect(resistorBands(100)[0]).toBe("#7b4b2a"); // brown
    expect(resistorBands(100)[1]).toBe("#1c1c1c"); // black
    expect(resistorBands(100)[2]).toBe("#7b4b2a"); // brown (×10)
    //1 kΩ = brown, black, red (10 ×100)
    expect(resistorBands(1000)[2]).toBe("#c0392b"); // red (×100)
  });
});
