# Master Component Library — pre-work: inspection, inventory, architecture

Date: 2026-11-24 · Status: **Q1–Q3 ANSWERED · P0 · P1 · P2 (E1+E3, §1+§4) · P3 (§2 Inputs, E3) · P4 (§3 Outputs, E6) DELIVERED**
(Q1 engines-first · Q2 Arduino runtime = later milestone · Q3 first wave = basics §1+§4+§2+§3)
Source: user "MASTER PROMPT – Complete Tinkercad Circuits Component Library" (17 sections).
Rules from §16: inspect first · no duplicates · unified component system · separate 3-D
from electrical logic · keep wiring v2 · never break existing simulation/tests.

---

## 1. What exists today (inspection results)

| Area | State | Where |
|---|---|---|
| Catalog | **65 device types**, 12 categories (Power, Controls, Indicators, Switching, Protection, Passives, Motors, Drives, Instruments, Sensors, Automation, Connection) | `data/library.ts` `LIBRARY` + `CATEGORIES` |
| Device model | `{id, type, name, x, y, rot?, flip?, params: Record<string, number>}` — numeric params only | `state/store.tsx` |
| Terminals | `terms: string[]` per type (index = terminal id), `kinds[]` (pwr+/gnd/sig) for auto-colour, `termCount()` drives `.psim` validation (no hard cap — scales to breadboard matrices) | `library.ts`, `psim.ts` |
| Art | SVG pictorial system, **63-contract test**, icons | `art/Pictorial.tsx`, `art/art.test.tsx` |
| Solver | **MNA nodal DC** (R stamps, V sources, VFD/PLC rows) + **ladder** (PLC scan) + settling loop + fault detection; per-device `readings`; visual states `lit/live/spin/energized/switches` | `solver/mna.ts`, `solver.ts`, `ladder.ts` |
| What sim handles | lamp, resistor, potentiometer, thermistor, buzzer, beacon, meters, motors(visual), contactor/relay/PLC, sources, breakers… (`sim:true` flag) | `mna.ts` cases |
| What sim does NOT | no transient (C/L dynamics), no nonlinear iteration (diode/BJT/op-amp), no digital/boolean engine, no sensor inputs, no MCU runtime, no instrument waveform modes | — |
| Wiring | **v2 shipped**: GL tubes, smart routing, smart preview, auto-colour, bends clipboard (86/86) | `canvas/WireGL.tsx`, `routing.ts` |
| UI | click library → click canvas to place; search (EN only); single selection; R rotate; zoom/pan; wire Ctrl+C/V; device copy **absent**; multi-select **absent**; props panel = hardcoded `if type==` fields | `Chrome.tsx` |
| Persistence | `.psim` strict validation (endpoints, termCount, params numbers, bends ≤64) — all new fields must stay additive/optional | `psim.ts` |

**Existing pieces that overlap the master prompt (do NOT recreate):**
resistor, capacitor, inductor, potentiometer, thermistor (§1 partial — all `sim:true`);
pushbutton NO/NC, selector, keyswitch,2-way (§2 partial); pilot lamps, buzzer, beacon (§3 partial);
battery, DC/AC sources (§4 partial); multimeter, voltmeter, ammeter (§7 partial);
relay coil (§9 partial); DC motor (§3/§9, art exists, `sim:false`); terminal block/connector (§10 partial).

---

## 2. Gap matrix vs the master prompt (§1–§11)

| § | Requested | Exists | New to build |
|---|---|---|---|
|1 General | R, C, polarized C, diode, zener, inductor | R, C, L ✓ | **polarized cap, diode, zener (+ nonlinear sim models)** —3 |
|2 Input | pushbutton, pot +17 sensors/switches | button, pot ✓ | slide switch, LDR, photodiode, ambient, flex, force, IR, ultrasonic, PIR, tilt×2, TMP36, gas, keypad4×4, DIP×3 — **17** + *live interaction while running* |
|3 Output | LED, RGB, bulb, NeoPixel family(6+), motors/servos(5), IR remote,7-seg, LCD16×2 | lamp art ✓, buzzer ✓, motor-dc art ✓ | **~16** + *animated behaviour* (light, rotation, angle, screen content) |
|4 Power |9V/1.5V/coin/AA/AAA/potato/lemon | battery ✓ (2-terminal DC) | **7** + per-source voltage/cells params |
|5 Breadboards | full/small/mini with real hole nets | — | **3** + *hole-matrix connectivity engine* (terms = holes, e.g. `A1…J60`, `termCount` already scales) |
|6 Microcontrollers | Uno R3, ATtiny, micro:bit, breakout + Arduino C++ runtime | code **export** only (M5) | **4** + pin I/O model + **runtime decision (Q2)** |
|7 Instruments | bench PSU, function generator, oscilloscope (+ multimeter realism) | multimeter/panel meters ✓ (readings exist) | **3** + waveform buffer, source models, measurement modes |
|8 ICs |555, dual555,741, quad/dual comparator, optocoupler | — | **6** + analog behavioral models |
|9 Power control | BJT×2, MOSFET small×2, power MOSFET×2, relay SPDT/DPDT,7805, LD1117, H-bridge, motor controller | relay ✓ (generic) | **11** + switching/regulation models |
|10 Connectors |8-pin header, USB-A, pin headers, jumpers | terminal block/plug ✓ | **4** (pass-through nets) |
|11 Logic |15 items (gates, Schmitt, FFs, latch, counter, adder, shift reg, Johnson, decoder) | — | **15** + *digital engine + truth-table test UI* |
|12 Library UI | bilingual search,3-D thumbnails, drag-drop, multi-select, device copy | search/rotate/zoom/copy-wire ✓ | AR names, thumbnail renderer, HTML5 drag-drop (keep click-place), multi-select, device duplicate |
|13 Properties | schema-driven per-type panels (name/value/unit/bands, LED color/Vf, motor V/RPM/dir, PSU limit, Arduino editor) | one hardcoded field per type | **schema-driven panel engine** (field kinds: number+unit, enum, bool, action) |
|143-D | realistic models, materials, labels, pins, zoom-to-detail, proportional sizes | SVG pictorial only | **GL device layer** (§3 below) — non-negotiable per §14/§17 |
|15 Simulation | every part electrically modelled | MNA DC + ladder | **engines E1–E7** (§4 below) |

**Totals: ≈86 new component types +7 engines + UI/props/3-D systems.**

---

## 3. Unified component system (§16: one registry,3-D ≠ electrical)

Single definition per type, assembled from independent slices — adding a future
component = one def file entry + one mesh factory + one sim descriptor, nothing else:

```
ComponentDef (keyed by DeviceType)
├── data      library.ts LibItem {label, meta, category, prefix, terms, kinds}
├── i18n      { en: {label, meta}, ar: {label, meta} }        // §12 bilingual search
├── params    ParamSchema[]  // {key, label, unit?, min, max, step, def} + enums/bools
├── props     which fields the §13 panel shows (driven by params schema)
├── art       existing SVG fn (art63 contract untouched — stays green)
├── model3d   mesh-factory (procedural Three.js: real form-factor, materials,
│              canvas-texture labels/pin numbers — NOT placeholder boxes)
└── sim       SimModel descriptor (see §4) — imported by solver only
```

**File layout (new):**
- `src/defs/<family>.ts` — component defs (passives, input, output, power, breadboard, mcu, instruments, ics, powerctrl, connectors, logic) + `src/defs/index.ts` registry
- `src/art3d/factories.ts` + `src/art3d/thumbs.ts` — mesh factories + offscreen thumbnails (same factories → sidebar3-D previews)
- `src/sim/models.ts` — electrical descriptors consumed by `solver/`
- `src/i18n/components.ts` — ar/en names for search
- existing files keep their contracts: `library.ts` (index/categories), `store.tsx` (DeviceType union grows), `psim.ts`, wiring v2 files **untouched**

**Rules:** `art3d` never imports `sim`; `sim` never imports `art3d`; both keyed by
type only. `params` stays `Record<string,number>` (psim-safe) — string-ish state
(colour choice, LCD text) goes to a new optional additive `Device.state?: Record<string,string>`
validated leniently in psim (legacy files unchanged).

**Canvas layering (extends the shipped v2 pattern):**
back SVG (grid+board) → **StageGL** (wires + device meshes, one renderer/canvas,
devices z-above wires; replaces `WireGL` internals, same props contract) → front SVG
(terminals, hit targets, labels, selection, ghost — all interaction stays SVG).
Export composite already draws the GL layer ⇒ devices appear in PNG/PDF automatically.
Zoom-to-detail: existing `view.k` sync, allow k→8 with device LODs (labels appear >k2).

---

## 4. Simulation engine roadmap (§15)

| Engine | Scope | Powers |
|---|---|---|
| **E1 transient + nonlinear** | time-step companion models for C/L; Newton iteration for diode/zener; behavioral R-on/off | §1 capacitors/diodes, oscillator timing |
| **E2 digital** | boolean/event engine: gates, FFs, counters, latches; bridge to MNA (logic-high = voltage source) | §11 truth tables, §37-seg/LCD decoders |
| **E3 live inputs** | while running: selected sensor shows a control (slider/toggle/target-distance) mutating `params`/`state` | §2 interactive sensors |
| **E4 instruments** | waveform ring-buffer for scope; function-generator source model (f, wave, amplitude); bench PSU as configurable source; multimeter modes | §7 real measurements |
| **E5 breadboard nets** | hole-matrix internal connectivity (rows/rails as implicit nets) feeding the existing net builder | §5 real breadboarding |
| **E6 actuator/display states** | motor speed/dir, servo angle, vibration, LED/PWM brightness, NeoPixel colour arrays, LCD/7-seg content (driven by E2/E7 pin values) | §3 animated behaviour |
| **E7 MCU runtime** | Uno/ATtiny/micro:bit pin I/O + Arduino C++ execution — **scope decision Q2** | §6 |

---

## 5. Delivery phases (draft — final order pending Q1/Q3)

- **P0 Registry & schema — DELIVERED** — `src/defs/{types,fields,index}.ts` registry (`defFor`/`arNameOf`/`hasSpecialPanel`), `src/i18n/components.ts` (65 Arabic names), bilingual `matches()`, schema-driven §13 panel (number/select/slider/hint) replacing hardcoded conditionals, +4 registry tests → **90/90**; live-verified (Arabic search, Voltage field, zero page errors).
- **P1 3-D stage — DELIVERED** — `src/art3d/{factories,devices,thumbs,index}.ts` factory
  toolkit (rounded-box extrude, pin cylinders, stud/screw, canvas-texture labels) +6 flagship
  models (resistor with value bands, tactile button with plunging cap, pilot light with
  emissive lens, DC supply with polarity marks/vents/studs, contactor with face plate/screws/
  status LED, terminal block); `DeviceGL` sibling WebGL canvas (z=9 above wires, JSON-keyed
  rebuild, zoom clamp0.35–8), cached offscreen sidebar thumbnails (6/6), export compositor
  includes device layer, front SVG keeps all interaction. Verified: **94/94**, headless
  pixel probes (upright labels, silver metal, lit lens OFF (20,82,47) → ON (65,255,140)
  while holding S1), PNG export contains devices, zero page errors.
- **P2 Engines E1+E3 + §1 General + §4 Power — DELIVERED** — E1: PWL Newton
  iteration for diode/zener branches (Vf / Zener clamp / blocking) inside the
  MNA assembler, C/L Norton companions committed once per150 ms tick via
  `solver/transient.ts` (histories via `SolveOpt.hist` — mna stays pure), real
  cells stamp Thevenin internal R (potato400 Ω, lemon250 Ω by default). E3:
  `live` schema fields emphasised with a LIVE badge while running (source /
  AC / battery / §4 cells / cap). §1: diode, zener, cap-polar. §4: battery-9v,
  aa, aaa,1.5v, coin-cell, potato, lemon —7 new sources with adjustable EMF.
 10 new procedural3-D models (16 total), bilingual search verified, +6 solver
  tests → **100/100**; browser: placed lemon+diode render in GL, LIVE badge on
  Voltage, zero page errors.
- **P3 §2 Inputs + E3 live controls — DELIVERED** —15 new input types
  (`slide-switch`, `ldr`, `photodiode`, `ambient-light`, `flex-sensor`,
  `force-sensor`, `ir-sensor`, `ultrasonic`, `pir`, `tilt-switch`,
  `tilt-switch-2`, `tmp36`, `gas-sensor`, `keypad-4x4`, `dip-switch`) → **88
  types**. Every sensor carries a `live` schema field (slider/select) with the
  LIVE badge while running; **keypad-4x4 special panel** (16-key grid,
  press-and-hold bridges that key's row↔column). Electrical: `isShort` (slide /
  IR / PIR / tilt NO+NC / ultrasonic distance / gas ppm), `resistanceOf`
  (LDR / photodiode / ambient / flex / force / TMP36), `extraPairs` +
  `termCountOfDev` (DIP poles bridge their own pairs; keypad8 & DIP6 register
  all terminals; PLC-style dangling check keeps only the main pair required).
  Pictorial:15 cases (keypad/DIP extra pins drawn at terminalPos top/bottom
  rows). **3D:15 models →31 total**. +6 E3 tests → **106/106**; tsc + build
  clean; browser proof: AR search → Slide switch, keypad key7 held with LIVE
  badge, LDR lux slider, zero page errors (`p3-sensors.png`).
- **P4 §3 Outputs + E6 visible behaviour — DELIVERED** — **11 new types**
  (`led`, `rgb-led`, `bulb`, `neopixel`, `neopixel-strip`, `servo`,
  `gearmotor`, `motor-encoder`, `ir-remote`, `seg7`, `lcd16x2`) + `motor-dc`
  promoted to `sim:true` → **99 types**. **Multi-channel PWL engine (§15/§16
  upgrade):** `mna` now stamps nonlinear *channels* (`NlChan`) instead of one
  branch per device — led =1 (Vf≈2), rgb-led =3 (R/G/B → common cathode),
  seg7 =8 (segment → CC1, Vf≈1.8) — with per-channel `conducting`,
  `channels[id][]` in the solve result and loop-detection fed by any conducting
  channel. `extraPairs`: NeoPixel DIN↔DOUT data pass-through, seg7 CC1↔CC2
  tied. `isSource` + gated source: ir-remote stamps an open while its button is
  released and a3 V source while pressed. **E6 behaviour:** `lit` (led/rgb via
  channels, bulb, buzzer+beacon finally light, neopixel rail >2 V, servo power
  LED, LCD backlight >4 V, ir-remote button), `spin` += gearmotor/motor-encoder,
  servo arm rotates with the live `angle` slider, LCD screen text is real
  content — new additive `texts: Record<id,[l1,l2]>` project field (store
  action `text`, `.psim` save/load validated round-trip) + special panel with
  two16-char inputs. Art:15→…11 pictorial cases (contract **99**), **3D:11
  models →42 total** (GlDevice gained `spin/chans/text`, dkey rebuilds on
  them). Tests: +9 E6 +3 psim-texts → **118/118**; tsc + build clean; browser:
  LCD renders "HELLO WORLD" in WebGL, LED Colour select + Forward voltage
  fields, servo/NeoPixel live sliders, IR button select, dangling-fault toast
  (+9 more), zero page errors (`p4-outputs.png`, `p4-outputs2.png`).
- **P5 §5 Breadboards (E5)** ✓ — three sizes (full30×10 +4 rails, half15×10 +
  rails, mini15×10) with real hole grids: `breadboard.ts` geometry (pitch5.5,
  a–j rows, rail strips, group ids), terminals = every hole (`bbTermCount`
  420/210/150, kinds `pwr+/gnd` per rail, `sim:true`), MNA registers **wired
  holes only** + unions strip/rail groups (`regTerms` in both pre-reg loops,
  connectivity + `optionalTerm` true → no dangling faults), art contract102
  (numbered rows, a–j letters, red/blue rails, ±, centre-channel gap),
  3-D textured top face (hole grid canvas texture — DoubleSide + flipY=false
  per the y-down camera), footprint-driven selection ring/hit-rect/labels,
  shrunken hole markers (SVG `.bb-hole` transparent — texture draws holes),
  smart-routing obstacle exclusion (source + cursor-body) so hole wires don't
  wrap the board, terminal click selects the device in select mode (board is
  all-holes). Tests: +6 E5 connectivity (same-strip/different-row/centre
  channel/rail polarisation/unwired-no-fault/half+mini) → **124/124**; art
  contract102, art3d45-set + stud test exempt for hole terminals. Browser:
  AR search "لوحة توزيع", place + zoom, hole→hole wire (4 wires), properties
  hint, zero errors (`p5-breadboard.png`).
- **P6 §10 Connectors + §11 Logic (E2)** — truth-table test panel.
- **P7 §8 ICs + §9 Power control (E1 nonlinear)**.
- **P8 §7 Instruments (E4)**.
- **P9 §6 Microcontrollers (E7)** — pending Q2.

Phase exit (every time): `tsc` clean · all tests green (grow, never break) ·
wiring v2 + art63 + psim untouched contracts green · headless visual proof ·
Pages redeploy · build-log entry · Arabic phase report.

**§17 completion checklist per component:**3-D model ✓ · real terminals ✓ ·
editable props ✓ · electrical behaviour ✓ · works with the rest ✓.

---

## 6. Scope answers (ask_user)

1. **Phase order → engines-first** (confirmed): P0 registry → P13-D stage →
   engines + category waves per §5, section order used inside waves.
2. **Arduino C++ runtime → later milestone**: P9 delivers the board (pins,
   pin I/O model, C++ editor + export as today); execution is a separate
   follow-up milestone (Q2 answer).
3. **First wave → basics**: §1 General + §4 Power + §2 Input + §3 Output
   (complete per §17 checklist) before breadboards/logic/ICs/instruments.

## 6b. Open questions

None remaining — see §6.

1. Phase order: engine-first (recommended) vs strict §1→§11 order.
2. Arduino C++ runtime: later milestone (recommended) vs inside this programme.
3. First delivery wave after P0/P1: basics that make circuits run (recommended) vs your literal section order.
---

## §10 + §11 (P6 — E2) — logic, sequential & connectors (18 new, registry now **120**)

| # | Component | Type id | Category | Prefix | Terms | Sim | Notes |
|---|---|---|---|---|---|---|---|
| 103 | 8-pin header | `header-8` | Connectors | HDR | 1–8 | ✅ | 1×8 pin strip, model + pins |
| 104 | USB-A connector | `usb-a` | Connectors | USB | VBUS,D-,D+,GND | ✅ | receptacle model |
| 105 | Jumper link | `jumper` | Connectors | JP | 1,2 | ✅ | 1 mΩ ideal short (bypasses termCountOf) |
| 106 | AND gate | `and-gate` | Logic | G | A,B,Y | ✅ | truth table · Norton source · GateArt |
| 107 | OR gate | `or-gate` | Logic | G | A,B,Y | ✅ | |
| 108 | XOR gate | `xor-gate` | Logic | G | A,B,Y | ✅ | |
| 109 | NAND gate | `nand-gate` | Logic | G | A,B,Y | ✅ | |
| 110 | NOR gate | `nor-gate` | Logic | G | A,B,Y | ✅ | |
| 111 | NOT gate (inverter) | `not-gate` | Logic | G | A,Y | ✅ | |
| 112 | Schmitt trigger | `schmitt` | Logic | G | A,Y | ✅ | hysteresis3.0/2.0 |
| 113 | Half/full adder | `adder` | Logic | ADD | A,B,S,CO | ✅ | |
| 114 | BCD → 7-seg decoder | `decoder` | Logic | DEC | D0–D3,a–g | ✅ | 11 terms, DipArt |
| 115 | JK flip-flop | `jk-ff` | Logic | FF | J,K,CLK,Q,Q' | ✅ | rising edge |
| 116 | D flip-flop | `d-ff` | Logic | FF | D,CLK,Q,Q' | ✅ | rising edge |
| 117 | SR latch | `sr-latch` | Logic | LAT | S,R,Q,Q' | ✅ | **level-sensitive** |
| 118 | 4-bit counter | `counter` | Logic | CTR | CLK,RST,Q0–Q3 | ✅ | level-RST |
| 119 | 4-bit shift register | `shift-reg` | Logic | SHF | CLK,SER,Q0–Q3 | ✅ | |
| 120 | Johnson counter | `johnson` | Logic | JON | CLK,Q0–Q3 | ✅ | |

Engine: `src/solver/digital.ts` (settle ≤10, `SimResult.dig`) · UI: Chrome `LogicPanel` truth table (live row + ✓/✗) · proof: `proof-p6.cjs` → `p6-logic.png`.
