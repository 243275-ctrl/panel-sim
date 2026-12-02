# Build log — panel-sim

## 2026-11-24 — M0 vertical slice

**Screens**

| ID | state | what's missing |
| --- | --- | --- |
| S01 start | done | — (New blank + Load example) |
| S02 editor canvas | partial | pan/zoom, undo/redo, save/open, full library (M1) |
| S05 simulation | partial | full nodal solver, richer faults (M2); Run/Stop/Reset + hold-to-close work |

**Done**

- Shell: titlebar (chrome), toolbar, library/properties panels, status bar;
  tokens.css wired end to end (no raw hex in components).
- Canvas: 20 px snap grid, place with ghost, two-click terminal wiring with
  preview, select (device + wire), Del/Esc/W/V keys, own schematic symbols
  (DC source, NO push button, pilot light), selection ring, `live`-token
  animated wires while current flows.
- Solver: pure TS single-loop DC (union-find; a source never bridges its own
  terminals). Faults: dangling terminal, no source, multiple sources, short
  circuit. **7/7 vitest tests pass.**
- Sim UX: Run → hold S1 → H1 lights, wires animate; fault banner while
  running; Stop/Reset clear held buttons.
- Verified: `tsc --noEmit` clean, `vite build` ok (241 kB JS), vitest 7/7.

**Harder than it looked**

- The "closed loop" check: a first cut unioned the source's own terminals,
  so every circuit read as closed. Fixed in solver (source excluded from
  self-bridging) and pinned by tests.
- Dangling-terminal faults fire per terminal — noisy on a blank project;
  acceptable for M0, will group by device later.

**Deviations (honest)**

- `replica/clone-screens/*.png` screenshots not captured: sandbox has no
  display/browser. Capture at first desktop run — required before
  replica-diff scoring.
- Styling is plain CSS on token vars; the Tailwind mapping from
  replica-design stays ready in `replica/design/tailwind.config.example.js`.
- Electron is an optional dependency: the launcher is installed here but the
  platform binary download was skipped in the sandbox (no display anyway).
  `npm install` on a desktop machine + `npm run electron` runs the real shell.
- Library search disabled until the full library (M1).

**Next:** M1 — full device library with own SVG art, properties forms, save /
open `.psim`, undo/redo, pan/zoom.

## 2026-11-24 — M1 editor

**Decision recorded:** every part of the app is **free** — no Pro tier, no
locked tiles, no license server (features.csv gating row → skip;
architecture payments row → "none — ever").

**Screens**

| ID | state | what's missing |
| --- | --- | --- |
| S01 start | done | — |
| S02 editor canvas | partial | copy/paste; drag-to-move of placed devices (rotate/mirror/pan/zoom done) |
| S03 library | partial | 15 of 45+ types; full pictorial art; search + categories done |
| S04 properties | done | — (name, voltage, resistance, motor 6/9/12, rotate/mirror) |
| S05 simulation | partial | same as M0 (M2 = nodal solver) |
| S09 save/open | partial | download + file-open work; native OS dialogs need the desktop shell |

**Done**

- Undo/redo (Ctrl+Z / Ctrl+Y, 100-step history on document changes only).
- Rotate 90° (R) / mirror (M) with terminal positions rotated correctly.
- Pan (drag) + zoom (wheel, 35–300%) with cursor-anchored scaling.
- `.psim` v1: versioned JSON, fail-closed validation (6 tests: bad JSON,
  dangling wire, duplicate id, bad rot, bad motor connection, round trip).
- Library: 15 device types in 7 categories with working search; all free.
- Solver: resistors now act as loads (V/R); unmodelled types refuse to close
  a loop and say "model arrives in a later milestone".
- Verified: **15/15 vitest**, `tsc` clean, `vite build` ok.

**Harder than it looked**

- Rotation: terminals must land exactly on grid after 90° turns — integer
  rotation table instead of trig (floating point broke snapping).
- History: only document-changing actions push undo steps (wire-preview
  clicks and run/stop must not pollute the stack) — decided by comparing
  device/wire/project references after each action.

**Still missing (carried):** clone-screens screenshots (no display in
sandbox), copy/paste, native file dialogs, drag-move.

**Next:** M2 — full nodal DC solver (multiple sources, ground, parallel
branches), then M3 motors + control.

## 2026-11-24 — Windows packaging

- `npm run package:win` builds a real **PanelSim.exe** (Electron 41, x64) —
  verified: PE32+ GUI executable, asar contains dist/ + electron/ + package.json.
- Local NSIS installer step needs `wine` (unavailable in sandbox) — falls
  back to the portable zip, and `.github/workflows/windows-release.yml`
  builds the native installer on `windows-latest` (triggered by tag `v*`).
- Icon: `build/icon.ico` drawn with PIL (our own art, chrome + live bolt).
- `vite base: "./"` for file:// loading; CSP meta removed (Electron
  webPreferences provide isolation: contextIsolation + sandbox).

## M1b — Visual parity & complete parts library (2026-11-24)
- **All 55 device types** wired through store/psim/solver/canvas/chrome from a single
  `src/data/library.ts` registry (12 categories: power, control, indicators, switching,
  protection, passives, motors, drives, instruments, sensors, automation, connection).
  Every type is free forever — no tiers, no locked parts (user directive).
- **Own pictorial artwork** `src/art/Pictorial.tsx`: 55 parametric SVG drawings
  (contactor with screws, breaker with toggle + C16 marking, VFD with LCD + keypad,
  motor with fins, e-stop mushroom, pilot lights with glow, DIN-mounted PLC…).
  Wire tabs share a strict (±30, 0) contract with the canvas. No asset from any
  third-party product was copied (ToS §2 of the target product forbids it; we draw our own).
- **Properties → Terminals list**: per-device rows (number, semantic label from the
  library registry, connected end or open) with the target's green connected styling.
- **Panel board backdrop**: generic grey enclosure + two screwed DIN rails behind the
  workspace — matches the pictorial look without copying their art.
- Solver: `lamp-amber` lights like `lamp`; `button-nc` conducts unless held;
  unmodelled-part faults only fire for devices that are actually wired.
- Verified: tsc clean · vitest **15/15** · vite build OK. Multi-terminal devices
  (breakers 3p+, PLC I/O) still use the 2-terminal wiring model until M3.

## M2 — Nodal solver: real voltage & current readings (2026-11-24)
- **`src/solver/mna.ts`** — Modified Nodal Analysis (DC): node graph from wires +
  ideal shorts (fuses/breakers/inductor/ground/closed switches), resistive stamps
  (loads + instruments), voltage-source branch currents (DC/AC-RMS/battery/generator
  defaults 24/230/400 V), Gaussian elimination with partial pivoting. Singular
  systems (e.g. parallel ideal sources) report a clean fault instead of NaN.
- **Modelled types now 35/55**: sources, ground, all switches (NO/NC/estop/selector/
  keyswitch/2-way), lamps, resistors, buzzer/beacon, protective shorts (fuse, QF, MCCB,
  FSP, RCCB, FR), passives (R/C/L/pot/NTC), instruments (V/A/multimeter/clamp —
  1 MΩ voltmeter, 1 mΩ ammeter), connection hardware. Remaining 20 (motors, drives,
  PLC I/O, contactor coils, transformers, sensors) → M3/M4.
- **Short-circuit guard**: loop with zero/near-zero resistance → fault, no Infinity.
- **UI**: properties show a **Live** row (V · mA/A) for the selected device; meter
  faces display their reading (needle sweeps on V/A meters); status bar shows source
  current + loop state; library tiles badge "simulated now" from real model flags.
- Verified: **vitest 25/25** (9 loop + 10 nodal + 6 file), tsc clean, vite build OK.
  Known limit: DC/RMS phasor-free model — AC shown as RMS magnitude; motors/coils M3.

## M1b-polish — Pictorial art v2: material system (2026-11-24)
- User rated first art pass at **60%** quality — full rework of `src/art/Pictorial.tsx`:
  shared **material system** (12 gradients: brushed metal, body/face plastic, dark
  housing, red/green/amber/blue/copper, LCD, three lens radials, gloss) + **filters**
  (drop shadows ×2 scales, lamp glow), unified top-left light direction.
- Detail pass on all 55 types: cross-slot screws, bevelled enclosures with gloss/shade
  edges, recessed breaker toggles with red rockers, contactor terminal banks + coil
  window, motor fins/flange/shaft/fan cover, VFD LCD glow + individual keypad caps,
  meter glass-streak + needle sweep, PLC LED glow + terminal cavities, nameplates,
  vents, DIN clips. Ground gained metal entry stubs so wires land on metal.
- **New `art.test.tsx`**: renders all 55 types server-side (no empty/undefined/NaN
  art), pins the ±30 terminal geometry contract, lamp glow + meter readouts, shadow
  presence on enclosure types. vitest include widened to `*.test.{ts,tsx}`.
- Verified: **vitest 29/29** (25 + 4 art), tsc clean, vite build OK.

## M3 — Professional sim: PLC programming, VFD, sensors (2026-11-24)
- **Multi-terminal wiring**: terminals are now `number` with per-type labels —
  PLC exposes **10 terminals** (L+, M, I0.0–I0.3 top, Q0.0–Q0.3 bottom), VFD **6**
  (motor out U/W on the sides, mains L/N top, DI1/COM bottom). Art, hit-testing,
  terminalPos layout, properties list and `.psim` validation all share the count.
- **Ladder programming**: `solver/ladder.ts` — rungs of OR-branches + series tail +
  coil (DOL seal-in shapes), tags I0.x/Q0.x/M0–M7, two evaluation passes per scan,
  unknown tags fail safe. New **▤ Program editor** (add rung/branch/contact, NO↔NC,
  tag selects, live TRUE highlighting, comments) stored inside `.psim`.
- **Scan cycle**: store `tick` every 150 ms while running → MNA → input image from
  DI terminal voltages (>12 V) → `evalLadder` → output image → next solve.
  Outputs drop to safe state on Stop; scan counter in the status bar.
- **MNA upgrade**: per-terminal voltages `tv[]`; PLC stamps (pwr R, 10 k DI sinks,
  sourcing 24 V DO channels); VFD stamps (V/f output E=400·f/50, line-side R,
  DI sense); Gaussian now handles isolated nodes as free variables (unwired Q
  terminals) and still rejects inconsistent systems (conflicting sources).
- **Settling loop**: contactor/relay coil >12 V → linked `grp` aux contacts switch
  (NO closes / NC opens); VFD run = panel OR DI1>12 V; iterate MNA↔states ≤5 until
  stable — sensors (prox/photo/pressure/level) change topology from their params.
- **Models added**: motors (load + rpm label + spin), coils as loads, contactors/
  relays/aux/changeover, all four sensors, PLC, VFD → 49/55 types modelled.
- **UI**: PLC properties with I/O LED grid + scan count; VFD operator panel
  (run/stop, fwd/rev, 0–120 Hz slider); sensor process controls; group-link
  selector; third start example **"PLC demo — sensor → ladder → contactor → motor"**.
- Verified: **vitest 38/38** (incl. end-to-end demo seal-in test + VFD test),
  tsc clean, vite build OK, live dev server 200s. Honest limits: no timers/
  analog scaling/safety blocks yet (M4), VFD modelled as V/f source (no fault
  diagnostics), star-delta templates pending.

## M4 — Timers, templates, Pt100 (2026-11-24)
- **TON timers T0–T3** in the ladder: preset on the rung (seconds, editor field
  appears when the coil is a timer), accumulated in `PlcIO.timers` once per scan
  (dt = 150 ms live, injectable in tests), instant reset when the rung drops.
  Timer contacts resolve against the owning rung's preset; second eval pass no
  longer double-counts time.
- **Templates** (start screen): **timed sequence** (stage 1 lamp + seal-in → T0
  3 s → stage 2 contactor → motor) and **flasher** (T0 ↔ M0 oscillation driving
  Q0.0 beacon at ~1 Hz). Both wired end-to-end and pinned by integration tests.
- **Pt100 modelled** on the standard curve R = 100·(1+0.00385·t) with a temp
  slider; series/divider wiring gives live readings (tests: 138.5 Ω @100 °C).
- Stop now clears timer accumulators via fresh `emptyIO()`; `.psim` unchanged
  (program/presets already persisted; runtime timer state is not).
- Verified: **vitest 46/46** (7 files), tsc clean, vite build OK, live server 200s.
- Honest limits kept: star-delta needs multi-terminal 3-phase hardware (not
  faked), 4–20 mA full loops & safety relay blocks remain roadmap, no VFD fault
  diagnostics.

## M4b — Export (PNG/PDF) + overload protection + render fix (2026-11-24)
- **Export toolbar**: 🖼 PNG (2× raster) and 📄 PDF. Pipeline: clone the canvas
  SVG → inline `getComputedStyle` whitelist (grid/art already use presentation
  attrs + in-document defs) → off-screen canvas → PNG, or JPEG → **hand-rolled
  single-page PDF** (Catalog/Pages/Page/Image XObject, DCTDecode, byte-accurate
  xref — zero dependencies, offline-safe in Electron). Pure PDF writer pinned by
  a structural test (header, xref offsets, stream bytes).
- **Thermal overload protection**: overload was a dumb wire — now a 1 mΩ shunt
  (readable current, negligible drop) with trip rating property (0.1–16 A).
  Each store tick measures live |I|; over-rating latches `tripped[id]` → solver
  opens that device everywhere (stamps, bridges, readings i=0, voltage still
  shown), UI shows **TRIP** badge + properties Reset button; global Reset
  clears. Trips flow through scanPlc so PLC logic sees the real circuit.
- **Render bug fixed**: Canvas/StatusBar/Properties `simulate()` calls were
  missing `plcOut` — the UI never showed PLC DO power (tests passed, screen
  didn't). All three sites now pass `{plcOut, tripped}`.
- Verified: **vitest 50/50** (9 files), tsc clean, vite build OK, live 200s.

## Entrepreneurs + Brand (2026-11-24)
- **Entrepreneur (replica-entrepreneur):** public-review research honest —
  **0 reviews found** (MS Store says "There aren't any reviews yet"; no
  Play/Reddit/HN/G2/Capterra presence; unrelated same-name apps excluded).
  `reviews.csv` header-only; `reviews.py` refused empty input as designed;
  `feedback.md` records sample size + checked sources; `fixes.md` grounds the
  fix plan only in store facts [F], the commissioner brief [B] and parity
  gaps [P]. Two `features.csv` rows added (original=no): full offline (no
  license server), all devices free forever. Angle A recommended: "free
  forever, offline, professional".
- **Brand (replica-brand):**20→5 name candidates with run/to-run checks —
  LadderLab rejected (ladderlab.dev, same category), Voltiq rejected (4+
  live collisions); **PanelSim kept** (dissimilar to the original, no
  same-category exact hit; domain/TM checks marked to run — no whois here).
  Palette swapped: accent `#2f5bea` → `#6d28d9` violet-700 (different hue
  family from original navy/sky `#1a3a6b`/`#0ea5e9`); contrast.py **0 AA
  failures (accent AAA 7.10:1)**. Logo brief + voice guide in brand.md;
  chrome title + index.html title now "PanelSim". Sweep with
  brand.json (name/domain/4 colours): **Clean** (exit0).

## Launch phase (2026-11-24)
- **pricing.md**: $0 forever, everything included — no Stripe by standing
  rule; internal-only comparison (vendor facts dated2026-11-24).
- **Landing page** `docs/index.html` (GitHub Pages-ready, self-contained:
  no CDN/fonts, violet brand, real screenshots only, no fake proof, no
  original name). Sections: hero(angle A) → problem → how it works →
  features → pricing → FAQ → CTA.
- **Screenshots**: Playwright chromium (deps installed via
  `playwright install-deps`) → `docs/assets/shot-{start,demo,landing}.png`
  (real captures: PLC demo running with live scan counter, ladder editor).
  Script: `scripts/screenshot.mjs`; playwright added as devDependency.
- **listing.json** (App Store + Play copy, reusable for MS Store text) →
  `listing.py`: **0 errors, 0 warnings** after trimming keywords to98/100
  and short description to67/80, removing "free" claims from short fields.
- **launch-plan.md**: channels (GitHub Releases live; Pages pending user's
  go; Store = user's account step), audience map, first-10 conversations,
  no-telemetry stance, honest metrics.
- **Preflight (all green)**: sweep clean · listing0/0 · parity exit0 ·
  tsc clean · vitest 50/50 · vite build OK.

## Art v3 — realistic relative sizes (2026-11-25)
- User check: "sizes must be realistic — battery was smaller than the relay".
  Full55-type audit against real-world size ladder
  (`replica/design/real-sizes.md`):16 geometry edits.
- Battery → wide 56×32 block (now widest non-motor); relay shrunk to cube
  30×36; transformer enlarged 46×46; DC/AC sources raised to PSU height
  40×48 (taller than contactor, as real DIN PSUs are); breaker-1p slimmed to
  20 w (18 mm pole); SPD slimmed 21 w; protection heights normalised to 46
  (overload/rccb/mccb/breaker-3p); overload RESET label moved inside the
  button; prox/photo barrel lengthened (M12×60); generator enlarged; panel
  meter faces grown to Ø44; **ground got a faceplate chassis** (was a bare
  symbol — clarity win).
- Verified: tsc clean, vitest **50/50** (geometry contract holds — tabs still
  ±30), vite build OK, before/after sheets in replica/design/.

## Stone-polisher integration — option ج (2026-11-25)
- User's own Unity program (github.com/243275-ctrl/stone-polisher-simulator)
  supplies device drawings; choice ج = recolor theirs (vs أ direct import /
  ب redraw ourselves). Pipeline committed as
  `scripts/recolor-stone-icons.py`: crop card (drops baked terminal stubs),
  flood-fill background → transparent, nearest-color remap to our palette
  (15 pairs → C tokens + brand accent), header retext for the shared sensor
  art (STONE / FLOW / THICKNESS in white on the band).
- **15 icons** in `src/art/icons/` (207×223, 1.3–1.9 KB each) imported with
  vite `?inline` data URIs so the SVG→PNG exporter embeds them cleanly
  (verified: base64 free of NaN/undefined for the art.test contract).
- **Library 55 → 63**: +8 unique types from their program —
  three-phase-supply (Power), digital/ analog input+output ×4 (Automation),
  stone / water-flow / thickness sensors (Sensors). All honest `sim:false`
  (deferred like plc-expansion/transformers) — wiring them yields the
  "simulation model arrives in a later milestone" fault, not fake physics.
  Prefixes PS/DI/DO/AI/AO/SC/FS/TS (no collisions).
- **7 covered types** now wear recolored cards: DC source (POWER 24V),
  push buttons NO/NC (START/STOP), E-stop, control relay, overload (THERMAL),
  terminal block (TERMINAL). Shadow-bound five (contactor, breaker-1p,
  motor, vfd, plc) + lamp/meter stay on our SVG — tests bind them.
- Sizes follow the real-sizes ladder: cards 30–47 tall, below battery/motor.
- Verified: tsc clean · vitest **50/50** (63-type contract) · vite build ·
  art sheet regenerated (`replica/design/art-sheet-after.png`) · parity exit 0.

## Live deploy + v0.7.0 + Arduino export — M5 (2026-11-25)
- **Preflight (replica-deploy skill)**: tsc · vitest · build · parity exit 0 ·
  sweep clean · listing 0/0 — plus the checklist gaps found and fixed:
  `privacy.html` + `terms.html` + `favicon.ico` (`32ae451`). Full record in
  `replica/deploy.md`.
- **Core-flow check caught a real blocker**: the repo was `private`, so every
  anonymous link 404'd — landing CTA, installer download, everything. On the
  user's go: repo made **public**, Pages enabled (`main /docs`) →
  **live at https://243275-ctrl.github.io/panel-sim/** — all routes
  (`/`, privacy, terms, favicon, releases/latest, assets) verified 200/206
  anonymously.
- **v0.7.0 shipped** (user's go): version bumped BEFORE tagging, CI run
  `45715673348` green in 2m40s → `PanelSim.Setup.0.7.0.exe`
  (213,108,876 B, auto-uploaded); local `electron-builder --win dir` →
  `PanelSim-win-x64-0.7.0.zip` (262,031,720 B) uploaded; release notes set;
  both assets downloadable anonymously (206).
- **M5 chosen by user: Arduino** (over the default scope option). First cut —
  ladder → `.ino` export: `src/export/arduino.ts` mirrors `evalLadder` 1:1
  (OR-branches AND tail, NC negation, TON accumulate/reset-on-drop, pass-2
  settle without re-accumulation, unknown tags read OFF), default pin map
  I0.x → D2–D5 (INPUT_PULLUP, LOW=ON), Q0.x → D8–D11; new 🔌 .ino toolbar
  button beside PNG/PDF. Tests **59/59** (9 new, incl. a brace-before-comment
  guard — g++ originally caught `//` swallowing the block's closing brace);
  a generated 4-rung example passes `g++ -Wall -Wextra -fsyntax-only`
  against an Arduino shim.
- **2026-11-24 — wiring UX (Tinkercad grade):** press-and-drag from any terminal in ANY tool (select included), click-click preserved, live preview while armed everywhere, always-on terminal hit targets + hover affordance, Escape/empty-click cancel; per-wire color palette (Default/Red/Blue/Green/Amber/Black) on selection — undoable, stored in .psim (strict #rrggbb, old files load unchanged); selection highlight fixed to inline stroke (CSS no longer overrides it). tsc clean + vitest 66/66 (11 files, new src/state/wire.test.ts).
- **2026-11-24 — runnable web app on Pages:** site root now serves the REAL app (vite dist → docs/index.html, relative base + favicon + meta description) instead of the static landing — open the link and press ▶ Run, no download. Static landing preserved at docs/landing.html; privacy/terms/screenshots unchanged. Bundle ships the Tinkercad wiring upgrade (7a3d81c).
- **2026-11-24 — manual wire bends:** wires stay straight by default; while a draft is armed, clicking the canvas drops a bend point (preview follows through it, right-click/Esc cancels); a selected wire shows draggable bend handles (one undo entry per drop), midpoint handles insert new bends, double-click removes one. `Wire.bends?` flows through .psim (validated: ≤64 finite points). tsc clean + vitest 70/70 (11 files).
- **2026-11-24 — Tinkercad-grade wiring system v2 (integrated):** (1) **WebGL wire layer** (three.js): every wire is a real TubeGeometry with inverted-hull outline + glossy PBR body + junction spheres, orthographic camera synced to SVG pan/zoom, tight near/far (900–1100) so per-wire z-steps layer overlapping runs deterministically; SVG keeps ALL interaction (hit paths, bend handles, terminals) — zero behaviour change. (2) **Smart routing** (`src/canvas/routing.ts`): at creation wires auto-bend around device bodies (Liang–Barsky), scored no-hit → fewest crossings → shortest; panel Auto/Straight re-route; Shift constrains draft bends. (3) **Full settings panel**:8-colour organised palette (red/black/blue/green/yellow/orange/gray + default, meanings in titles), thickness1–4, type power/control/signal/data, routing buttons, endpoints with terminal names (termsOf), info (colour·px·bends·length), Copy/Paste style (Ctrl+C/V), Delete button. (4) **Compatibility advisory** (`src/state/compat.ts`): live↔live and AC↔DC mixes warn via toast but allow (user decision). (5) Terminal hover tooltips; export compositor draws grid SVG + GL canvas + interaction SVG (preserveDrawingBuffer). Verified: tsc clean, vitest **84/84 (12 files)** incl. routing.test, headless screenshots + pixel probes, PNG export download OK.
- **2026-11-24 — wiring v2 visual verification & layering fixes:** headless-browser audit (screenshots + canvas pixel probes) caught and fixed four real rendering bugs: (1) **board/rails sat in the front SVG over the GL tubes** → moved into the back layer *inside* the transform group (after the canvas-bg + grid rects, which were painting over it); (2) **wide ortho frustum (0.1–4000) quantised the0.03 per-wire z-steps** so overlapping runs z-fought → camera near/far tightened to 900–1100; (3) **ACES tone-mapping + hot lights desaturated colour-coding toward white** → NoToneMapping, ambient 0.4 / key 0.6 / fill 0.2 (hues stay exact); (4) inverted-hull outline now `depthWrite:false` (rims only). Plus `preserveDrawingBuffer:true` so the PNG/PDF compositor can drawImage the GL canvas. Verified: tsc clean, vitest **84/84**, on-screen pixel = red body between dark rims, PNG export contains board+rails+wires+devices.
- **2026-11-24 — wiring v2 gap audit vs plan (G1–G10 re-check):** re-read `wiring-v2.md` line-by-line against shipped code and closed4 residual gaps: (1) **G4 auto-colour rule table** — new wires now take colour from terminal kinds (`library.ts kinds[]`: pwr+ → red, gnd → black, signal → default; overridable in panel); (2) **`kinds?: TermKind[]` metadata** added to `LibItem`/`TYPE_META` + `kindOf()` helper (the planned mechanism compat+auto-colour were meant to share); (3) **G9 copy now carries bends** (clipboard = colour + thickness + type + bends, full-style paste); (4) **P3 draft preview follows the same smart router** (routeWire on pointer move unless manual bends are armed). Verified: tsc clean, vitest **86/86** (+auto-colour, +clipboard-bends), browser: created wire routed *around* S1 with correct black gnd colour (status bar4 wires), preview tube tracks cursor in empty space, zero page errors.
- **2026-11-24 — component library P0 (unified registry, §16):** pre-work inspection produced `replica/design/component-library.md` (65 existing types vs≈86 requested,7 engine roadmap E1–E7, phases P0–P9; scope answers engines-first / Arduino-runtime-later / basics-first-wave). Shipped P0: `src/defs` component registry (data + i18n + schema slices keyed by DeviceType, art/sim stay decoupled), `src/i18n/components.ts` Arabic names for all 65 types, bilingual library search (EN+AR), schema-driven properties panel (number/select/slider/hint fields — source/lamp/resistor/motor/button migrated, battery+AC voltage fields added per §4) replacing hardcoded conditionals; specialised panels (VFD/PLC/process sensors) untouched. Verified: tsc clean, vitest **90/90 (13 files)**, headless: Arabic search returns exactly Resistor, Voltage field renders, zero page errors.
- **2026-11-24 — component library P1 (3-D device stage, §14):** procedural three.js
  models for the6 flagships (resistor/button/lamp/DC source/contactor/terminal block) in
  `src/art3d` — shared factory toolkit (bevelled extrude boxes, pin cylinders matched to
  `terminalPos` ±30 exactly, studs/screws, canvas-texture labels with `flipY` corrected for
  the y-down world), materials tuned so metals read silver without an env map. New sibling
  `DeviceGL` canvas stacks above the wire layer (front SVG still owns terminals/selection/
  labels), rebuild keyed on device state, cached sidebar thumbnails, PNG/PDF compositor
  draws the device layer too. Bugs caught by live pixel probes & fixed: inverted CanvasTexture
  text, black metalness-without-env rendering, labels sunk behind the extrude bevel, preview
  wire z above devices. Verified: tsc clean · vitest **94/94 (14 files)** · build · headless
  screenshots (V1 closeup, H1 lamp, Run state) · lens OFF (20,82,47) → ON (65,255,140)
  holding S1 while running · PNG export downloads · zero page errors.
- **2026-11-24 — component library P2 (engines E1+E3, §1 General + §4 Power):** first
  complete wave per §17. **E1 transient+nonlinear**: `solveNodal` now runs a PWL Newton
  loop — diode/zener always carry a branch row (off =1e7 Ω bleed, on = Vf +0.5 Ω, zener
  reverse = −Vz), voltage activates / current deactivates (hysteresis, ≤8 passes);
  `conducting` feeds loop detection so a reverse-biased diode reads as an open loop.
  C (capacitor + new cap-polar) and L use Norton companions whose histories live in
  `solver/transient.ts` — seeded on Run, committed once per150 ms tick (many solves per
  render all read the same frozen history), wiped on Stop/Reset; without a history every
  solve keeps the legacy DC behaviour (cap = open, L =1 mΩ short) so old tests stayed
  green untouched. Real cells (potato400 Ω / lemon250 Ω) stamp Thevenin internal
  resistance in the source branch row — lemon powers a100 Ω load at0.9/(250+100) A.
  **E3 live inputs**: `live?: boolean` on schema fields + green LIVE badge while running
  (source/AC/battery/§4 cells/cap voltage or EMF adjustable mid-run). **New parts (10)**:
  diode, zener, cap-polar (§1) + battery-9v/aa/aaa/1.5v, coin-cell, potato, lemon (§4) —
  registry + Arabic names + schema fields + SVG art (art contract63→73) + procedural3-D
  models (16 modeled total, sidebar thumbnails auto) + solver models. Verified: tsc clean
  · vitest **100/100 (14 files, +6 E1)** · build · browser: Arabic search "زينر" → Zener
  tile, lemon+diode placed and rendered by DeviceGL, LIVE badge visible while running,
  zero page errors.
- **2026-11-25 — component library P3 (§2 Inputs + E3 live controls):**15 new input
  types — `slide-switch`, `ldr`, `photodiode`, `ambient-light`, `flex-sensor`,
  `force-sensor`, `ir-sensor`, `ultrasonic`, `pir`, `tilt-switch`, `tilt-switch-2`,
  `tmp36`, `gas-sensor`, `keypad-4x4`, `dip-switch` (library73→**88 types**, all
  `sim:true`, Arabic names, schema fields). **E3 interactivity**: every sensor value is
  a `live` slider/select with the LIVE badge while running; **keypad-4x4 special
  panel** —16-key grid in the properties pane, press-and-hold bridges that key's row
 ↔column with a live hint. **Electrical**: `isShort` gained slide/IR/PIR/tilt-NO/
  tilt-NC/ultrasonic-distance/gas-ppm contacts; `resistanceOf` gained LDR
  (1e6/(lux+1)), photodiode, ambient, flex (10k+bend·200), force, TMP36 (1k+t·12);
  new `extraPairs` + `termCountOfDev` — DIP poles bridge their own terminal pairs,
  keypad8 & DIP6 register every terminal (PLC/VFD-style), dangling-check still only
  requires the main pair. Art:15 pictorial cases — keypad/DIP extra pins drawn at
  the terminalPos top/bottom rows (y=±31). **3-D:15 models →31 total** (MODELED set
  test, thumbnails auto). Verified: tsc clean · vitest **106/106 (14 files, +6 E3)**
  · build · browser: AR "مفتاح انزلاقي"→Slide switch tile, keypad placed + key7
  held (held-text + LIVE badge), LDR lux slider, **zero page errors**.
- **2026-11-25 — component library P4 (§3 Outputs + E6 visible behaviour):**
 11 new output types — led, rgb-led (4-term common cathode), bulb, neopixel,
  neopixel-strip (DIN/DOUT), servo, gearmotor, motor-encoder (4-term), ir-remote,
  seg7 (10-pin), lcd16x2 (16-pin) — registry73→**99 types** + motor-dc promoted.
  **Engine upgrade:** mna nonlinear stamping generalized to *channels*
  (`NlChan` — device+ch+anode/cathode+Vf): led1 / rgb3 / seg78 branches share
  the PWL loop; solve result gains `channels: Record<id, boolean[]>` feeding
  loop detection + art; `extraPairs` ties NeoPixel DIN↔DOUT and seg7 CC1↔CC2;
  `termCountOfDev`/`optionalTerm` cover servo3/encoder4/seg7 (CC1 required)/
  lcd16 (power pair required). ir-remote = gated source (open when button
  released,3 V when pressed). **E6 states:** lit (led/rgb/seg7 via conducting,
  bulb/buzzer/beacon via voltage, neopixel>2 V, servo LED, LCD backlight>4 V,
  remote button), spin += gearmotor/encoder. **LCD text:** new additive
  `texts` field + `text` store action + `.psim` round-trip validation + special
  panel (two16-char inputs) + labelPlane lines in the WebGL model. **3-D:**11
  models →**42** (GlDevice +spin/chans/text, dkey rebuilds). Verified: tsc
  clean · vitest **118/118 (+9 E6, +3 texts)** · build · browser: LCD shows
  HELLO WORLD in GL, LED Colour=Green + Vf fields, servo angle & neopixel hue
  live sliders, IR button select, dangling toast "+9 more", **zero errors**
  (`p4-outputs.png`, `p4-outputs2.png`).

- **2026-11-24 — component library P5 §5 breadboards (E5).** Full/half/mini
  breadboards with electrically real hole grids: `src/data/breadboard.ts`
  (pitch, a–j signal rows, power-rail strips, group ids, footprints); library
  + i18n + field hints (102 types); `terminalPos` per-hole + type-aware
  `deviceRect`; MNA wired-hole registration (both pre-reg loops via `regTerms`)
  with strip/rail group unions — unwired holes cost no nodes, no dangling
  faults (`optionalTerm` true for bb); art contract **102** (numbers, letters,
  red/blue rails, centre channel); 3-D textured top face — canvas hole-grid
  texture, `DoubleSide` + `flipY=false` (y-down camera winding, same as
  labelPlane), face at z=2.78 (bevel top); transparent SVG `.bb-hole`
  markers so the texture shows through; smart-routing obstacles exclude the
  source device and cursor-body; hole click selects the device in select mode.
  Fixed en route: `vAt` no longer lazily indexes unregistered nodes (breadboard
  readings). Verified: tsc clean · vitest **124/124 (+6 E5)** · art102 ·
  art3d45 · build · browser: AR search, place/zoom, hole→hole wire (4 wires),
  properties hint, zero errors (`p5-breadboard.png`).

---

## P6 — E2 §10 + §11 (2026-11-24) ✅ — logic, sequential & connectors
**Scope:** registry **120** types (+18: header-8/usb-a/jumper,7 gates, adder, decoder, jk/d-ff, sr-latch, counter, shift-reg, johnson) + PIN_LAYOUTS + full art (contract **120**) + 3d models + **E2 engine** + **truth-table panel**.

**Engine `src/solver/digital.ts` (tdd-first,14 tests):** `LOGIC_V=5, ROUT=100, V_HI=2.5`, schmitt hysteresis `3.0/2.0`; combinational (gates/decoder/adder) as **Norton sources** — same stamping shape as LED in `mna`; **settle loop ≤10 passes** in `solver.tick` (change → re-solve, stable → stop); sequential state in `SimResult.dig` committed each tick and read back next call (`opt.dig`), `evalSeq` rising-edge + `seqDone` (once per call), SR-latch level-sensitive, counter level-RST, D/JK edge with `Q'=¬Q`; `truthRows/pinsOf` drive the UI.

**Wired-only registration:** a floating logic output is never a matrix node (else `G` alone → singular); input-only terminals optional in the fault check; jumper =1 mΩ ideal link (bypasses `termCountOf` — both terminals real).

**UI:** `Chrome LogicPanel` — combinational devices show the **truth table with the live input row highlighted** and a ✓/✗ live-vs-expected column; sequential show live pin badges (HIGH/LOW). Hint: `Y = A·B — HIGH when both inputs ≥ 2.5 V`.

**Art:** `GateArt` (D-shape, curved edge, pin-1 dot) + `DipArt` (black DIP body, notch, pin dots) + `pinsOfArt` multi-pin stubs at `pinLocal` coords (seg7 pattern). Contract test `toBe(102)` → **`toBe(120)`**.

**Models:** `logicModel` (body, front label, pin-1 dot), `dipModel`, `usbModel` (tongue + contacts), `headerModel`, `jumperModel` (shunt); TS6133 unused param → `_d`.

**Bugs fixed along the way:**
- `qSet/qGet` hardcoded to terms2/3 → JK has Q=3,Q'4 → parametrised via `outTermsOf(type)`.
- `inTermsOf` lumped not/schmitt with adder (`[0,1]`) → per-type `[0]`.
- AND + lamp load: `Rout ∥ R_lamp` divider → Y=2.5 V with R=100 Ω lamp — correct physics, test relaxed to `>2`.
- Floating outputs/inputs faulted the circuit → wired-only registration + optional input-only terminals.
- **`CATEGORIES` missing `Connectors`/`Logic`** → library search found nothing for the new types (grouped-by-category rendering silently drops unknown categories).
- Placed devices get **random ids** (`G7w8u9mm`) — name is `G1`; proofs must resolve `data-dev` from the group, not assume name==id.
- Bevel traps: front labels/dots must clear `d/2 + bevel` (logic `front=4.35`, usb tongue `5.9`, jumper shine `5`).
- art3d camera `top = -y/k` → **y+ = screen-down** (SVG convention) — pin-1 dot placed at `-(h/2-4)` (top-left).

**Proof (`proof-p6.cjs` → `p6-logic.png`):** search **AND gate** (EN + AR `بوابة AND`) → place → wire V1:24 V → A,B · Y → example lamp → **Run → lamp LIT** (both inputs HIGH, Vt=4.5) → stop, select gate → **truth-table panel:4 rows, live row highlighted, ✓** → **zero console errors**.

**Final:** tsc clean · **vitest 139/139** · DEVICE_TYPES **120** · art contract **120** · MODELLED **63** (logic35/63 etc unchanged for rest).

---

## أدوات الرسم الواقعية (2026-11-24) — Inkscape + GIMP + ImageMagick
**الطلب:** ربط برنامج رسوم حقيقي لرسم شكل واقعي لكل قطع المكتبة.
- **المثبّت:** Inkscape **1.4** · GIMP **3.0.4** · ImageMagick **7.1.1** (كان مثبتاً) · PIL 13 — Debian13، sudo متاح.
- **خط الإنتاج:** `tools/art/render.sh` — أوامر: `svg` (Inkscape SVG→PNG @dpi شفاف) · `sheet` (montage تواصلي) · `trim` (قص حواف شفافة) · `gimp` (دفعات headless).
- **العرض الأولي (`tools/art/svg/`):** مقاومة (خزف +شرائط لون100Ω + مسامير معدنية + ظل/لمعان) · **DIP-14** (جسم بلاستيك أسود + notch + نقطة pin1 +14 سنّاً معدنياً) · **LED5mm** (قبة بتدرّج شعاعي + بريق + إطار معدني + أرجل) → `tools/art/out/` و `/home/user/art-showcase-v2.png`.
- **الخطوة التالية:** حملة تدريجية لكل120 قطعة (فئة فئة) مع دمجها داخل `Pictorial.tsx` **مع الحفاظ على الفنّ-عقد120 ومواقع `<Tab>`** واختبارات الفن — الصور النقطية للعرض فقط، التطبيق يبقى SVG تفاعلي.

### عينات الأسلوب الواقعي لكل الفئات (22 قطعة — للاعتماد)
- **المولّد:** `tools/art/gen_samples.py` —22 قطعة بطلة عبر14 فئة (Power×2, Controls×2, Indicators×2, Switching×2, Protection×2, Passives×2, Sensors×2, Motors×2, Connection, Connectors, Logic, Drives, Instruments, Automation) — تدرّجات مشتركة (metal/gold/cu/grey/dark/white/lenses) + ظلال + لمعان + تسميات.
- **التصيير:** Inkscape @150dpi → `tools/art/out/samples/*.png` (22/22 مُتحقَّق: بصمات فريدة + ألوان متوافقة).
- **الألواح:** `/home/user/sheet-a.jpg` (11) + `/home/user/sheet-b.jpg` (11) + `/home/user/art-categories-showcase.jpg` (الكل) — **تم التحقق البصري: الجميع بجودة عالية ونمط موحّد.**
- **ملاحظة:** معاينة read_file تعطّت مع الصور الطويلة (>~600px ارتفاع) — الحل: ألواح ≤~670×570.

---

## إعادة تصميم النماذج الصناعية ثلاثية الأبعاد — الدفعة A (6 مكوّنات)
**الحالة:** PLC وVFD والمرحل والمحوّل أحادي الطور ومفتاح الاختيار والمقاومة المتغيرة أُعيد بناؤها هندسياً في Three.js؛ لا تزال بقية مكتبة MODELED-69/120 قيد التحديث — المشروع غير مكتمل.

- **PLC مستوحى من Delta DVP-40ES2:** جسم صناعي، صفوف أطراف I/Q وأرقامها، LEDs للحالة، واجهة RS-232، ملصق تعريف متعدد الأسطر، قواعد تثبيت.
- **VFD:** هيكل وفتحات تهوية ومبدد حراري، شاشة مضيئة 50.0 Hz، مفاتيح RUN/STOP/MODE/▲/▼/ENT مع وسوم، أطراف L/N وDI1/COM ومخارج المحرك.
- **Relay 24VDC:** مقبس، غطاء شفاف، ملف نحاسي، قلب وحديد تسليح وملامسات ظاهرة، A1/A2 وملصق 24VDC·8A.
- **Transformer 1-phase:** شرائح قلب EI، بوبينة عازلة، لفّات نحاسية ظاهرة، H1/H2، 230V/24V/60VA، أقدام تثبيت.
- **Selector:** لوحة تثبيت ومسامير، حلقة معدنية، مقبض مسنن ومؤشر ووسوم HAND/OFF/AUTO.
- **Potentiometer:** جسم، محور ومقبض مسنن وصامولة/حلقة وأطراف وقيمة 10kΩ.
- تحسين مصنع `labelPlane`: احتواء السطر الطويل تلقائياً ودعم الملصقات متعددة الأسطر (PLC وRelay).
- الحفاظ على مواضع نقاط التوصيل القائمة؛ لا تعديل على نظام الأسلاك أو المحاكاة.
- **التحقق:** `tsc --noEmit` نظيف؛ Vitest **139/139**؛ `vite build` ناجح (تحذير chunk حجمه أكبر من 500 kB قائم مسبقاً/غير مانع)؛ إثبات Playwright للأجهزة الستة، صفر أخطاء console. لقطات: `/home/user/p7b-{plc,vfd,relay,xfmr,sel,pot}.png`؛ VFD/PLC/Relay/transformer مُراجعة بصرياً.
- **الخطوة التالية:** PIR وUltrasonic وterminal-block وseg7 وservo، ثم بقية MODELED-63؛ يظل معيار القبول إعادة تصميم كل القطع مع التحقق من التوصيل والتفاعل.

## إعادة تصميم النماذج الصناعية ثلاثية الأبعاد — الدفعة B (5 أبطال)
- **PIR:** قاعدة تثبيت أكبر، غلاف أبيض، عدسة Fresnel نصف كروية مع حلقات بصرية متراكزة ومسماري تثبيت.
- **Ultrasonic HC-SR04:** قرصا محوّلين معدنيان مع أغشية داخلية، لوحة PCB زرقاء، مسارات نحاسية ومكوّنات SMD.
- **Terminal block:** مقطعان عازلان مستقلان، حواجز، فتحات إدخال الأسلاك، مشابك/براغٍ معدنية، ترقيم 1/2 ومشبك DIN؛ الطرفان الكهربائيان الأصليان لم يتغيرا.
- **Seven-segment:** لوحة PCB خضراء بفتحات تثبيت، شاشة أسود/رمادي وشرائح LED منفصلة، رؤوس أطراف بقيت على مواضعها.
- **Servo:** غلاف مصبوب، أذنا تثبيت وثقوب/مسامير، خط فصل، ترس ومحور وذراع متحرك، مقبس موصل.
- **التحقق:** `tsc --noEmit` نظيف · Vitest 139/139 · `vite build` ناجح · Playwright وضع المكونات الخمسة وشغّل المحاكاة؛ صفر أخطاء console.
- بقيت بقية نماذج MODELED-63 ضمن الخطة؛ لا يُعد هذا اكتمالاً للمطلب الكلي.

## إعادة تصميم المكوّنات — الدفعة C (عناصر التحكم والمحركات)
- **Slide switch:** مجرى معدني مع detents ومقبض منزلق ومسامير تثبيت وعلامات حالة.
- **DIP ×3:** مفاتيح rocker مستقلة مع مؤشرات مرئية وترقيم الأقطاب؛ صفوف الأطراف بقيت كما هي.
- **Keypad 4×4:** أغطية أزرار منفصلة بحواف لينة، مصفوفة أساسية 1–9/A–D/*/#، مع الحفاظ على مصفوفة التوصيل 8 أطراف.
- **Gearmotor:** أضلاع تبريد للمحرك، غطاء خلفي، علبة تخفيض، flange معدني ومسامير عمود خرج؛ terminalPos لم يتغير.
- **التحقق:** TypeScript نظيف · 139/139 · build ناجح · إثبات Playwright للأجهزة الخمسة وصفر console errors. الصور `/home/user/p7d-*.png`.

## إعادة تصميم نماذج الاستشعار — الدفعة D (5 مكوّنات)
- **IR receiver:** حلقة/نافذة بصرية شبه شفافة، عنصر استقبال وحساس إشارة، مع بقاء طرفي OUT/GND.
- **IR remote:** مرسل بنفسجي داخل bezel معدني، لوحة مفاتيح 3×4، غطاء بطارية وفاصل هيكلي؛ أطراف الطاقة ثابتة.
- **Ambient-light sensor:** لوحة PCB، حزمة حساس، نافذة ضوئية وقوس معدني.
- **Flex sensor:** طبقات polyimide مرنة ومسارات مقاومة serpentine وأقطاب نحاسية.
- **FSR force sensor:** منصة ضغط وحلقة معدنية وطبقات مستشعر ووسم الحمل.
- **التحقق:** TypeScript نظيف · 139/139 · build ناجح · إثبات Playwright للأجهزة الخمسة بلا أخطاء console؛ terminal coordinates غير متغيرة.
