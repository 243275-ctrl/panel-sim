# Wiring System v2 — Tinkercad-grade (analysis + plan)

Date: 2026-11-24 · Status: **DELIVERED — P1–P4 shipped, G1–G10 closed**\n(scope: webgl3d / smart / warn; commits `42911a6` + `6ecc056` + gap-close commit)
Prompt source: user (8-section Tinkercad wiring spec). Rule: inspect first,
preserve existing systems, implement integrated (not cosmetic).

---

## 1. Current system inventory (what exists today)

| Area | State | Where |
|---|---|---|
| Wire model | `{id, a, b, color?, bends?}` — additive optional fields, legacy-safe | `store.tsx` Wire |
| Draw | press-drag terminal→terminal in ANY tool + click-click | `Canvas.tsx` draft gesture |
| Manual bends | click-while-armed drops bend · drag handle moves (1 undo/drop) · midpoint handle inserts · double-click removes · right-click/Esc cancels | `Canvas.tsx` + `wireBend/wireBends` actions |
| Colors | 6-swatch palette (Default/Red/Blue/Green/Amber/Black) on selection, undoable, `.psim` round-trip (strict `#rrggbb`) | `Chrome.tsx` + `wireColor` |
| Selection | inline-stroke highlight (CSS-override bug fixed), always-on hit paths (14px) | `Canvas.tsx` |
| Terminals | always-on hit targets, hover accent ring, `data-dev/data-term`, press works everywhere | `Canvas.tsx` + `app.css` |
| Live look | green flow animation on `.wire.hot` (path-safe) | `app.css` |
| Info panel | endpoints shown `dev:term → dev:term`, Delete hint, bend hint | `Chrome.tsx` wireSel |
| Transport | serialize/parse `.psim`, validation (endpoints, termCount range, color, bends ≤64 finite) | `psim.ts` |
| Notices | toast `notice` action exists (reuse for warnings) | store + Chrome |
| Terminal names | `TYPE_META[type].terms[]` labels exist (e.g. `A1/A2`, `X1/X2`, `L/N`) — **not shown on hover** | `data/library.ts` |
| Tests | **70/70 (11 files)** incl. wire gestures/colors/bends/psim | `wire.test.ts` etc. |

## 2. Gap analysis vs the8-section spec

###✅ Already satisfied
- S1 attach to terminals (not floating) — wires start/end exactly on `terminalPos`.
- S3 start/end on terminal press, bend points add/drag/move, organized paths.
- S5 select, recolor without redraw, move bends, delete, connection info (partial).
- S7 "not lines-only" (bends exist), works with all components (`termCount` generic),
  electrical logic already separated from visuals (solver reads endpoints only),
  extensible data model (optional fields).

### ❌ Missing (the work)
| # | Gap | Spec ref |
|---|---|---|
| G1 | **Pseudo-3D appearance**: flat 2px stroke → glossy tube (outline + body + highlight, round caps/joins), endpoint **junction dots** | S1, S6 |
| G2 | **Full color system**: 7 categories (red/black/blue/green/yellow/orange/gray) — currently6, missing **yellow, orange, gray** | S2 |
| G3 | **Wire Thickness** (per-wire width) | S4 |
| G4 | **Wire Type** (power/control/signal/data — stored, drives suggested color) | S4 |
| G5 | **Routing mode** (straight ↔ orthogonal) + **obstacle avoidance** (never route through a component body) + crossing-minimization vs existing wires | S3, S7 |
| G6 | **Settings panel complete**: thickness, type, routing, bend count + clear, pretty endpoints w/ terminal names, explicit **Delete button** | S4, S5 |
| G7 | **Terminal name tooltips on hover** (`terms[]` exists) | S5 |
| G8 | **Compatibility warning** on electrically incompatible terminals (term kinds + rules + notice toast) | S7 |
| G9 | **Copy** (copy wire style/bends → paste onto selected wire) | S5 |
| G10 | Richer selected-wire info (color name, thickness, type, bend count, length) | S5 |

### ⚠️ Design decisions needed (asked)
- **3D depth**: true WebGL Mesh = rewrite of canvas+art (weeks, breaks SVG art
  system) vs **2.5D pseudo-3D layered strokes** (fits current architecture,
  Tinkercad-circuits itself is glossy-2D) — recommend2.5D.
- **Auto-routing depth**: manual bends only vs smart auto-bend around
  obstacles on create (recommend: manual + ortho + obstacle-avoid candidates).
- **Compatibility**: warn-but-allow (recommend, matches sim philosophy) vs block.

## 3. Files to modify (and what must NOT change)

### Modify
| File | Change |
|---|---|
| `src/canvas/routing.ts` **(NEW)** | Pure geometry: `wirePath`, ortho/Z candidates, segment∩rect tests, bbox per device, crossing-count scoring, route solver `routeWire(pa,pb,{mode,obstacles,existing})`. Unit-testable, zero React. |
| `src/canvas/routing.test.ts` **(NEW)** | obstacle avoidance, ortho shapes, crossing min, straight-when-clear. |
| `src/canvas/Canvas.tsx` | render glossy3-layer wires + junction dots; terminal `<title>` hover labels; use `routing.ts` for preview/create; auto-bend on create when straight hits a device. |
| `src/state/store.tsx` | `Wire.thickness?`, `Wire.wtype?`; actions `wireStyle` (thickness/type in one), `wireCopyStyle`/`wirePasteStyle`; auto-suggest color on create (rule table, still overridable). |
| `src/state/psim.ts` | validate thickness∈[1..4], wtype enum; pass-through. |
| `src/components/Chrome.tsx` | full wire settings:7-swatch palette, thickness segmented, type select, routing mode, endpoints w/ `termsOf()` names, bends count + Clear, Delete button, info lines. |
| `src/app.css` | glossy wire classes (outline/body/highlight), junction dot, terminal hover label, panel controls (seg buttons). |
| `src/data/library.ts` | optional `kinds?: string[]` terminal kind metadata (`pwr+ / gnd / sig …`) for compat rules + auto-color (additive; art tests unaffected). |
| `src/state/wire.test.ts`, `psim.test.ts` | cover new fields/actions/rules. |

### MUST NOT change (guard: current70 tests stay green)
- `src/solver/*` (mna, ladder, protection, presets) — electrical semantics untouched.
- `src/art/*`, `art.test` (63-contract), pictorial geometry.
- `src/components/Ladder.tsx`, M5 `export/arduino.ts`, electron/, export PNG/PDF.
- Existing store actions (place, tool, select, wireClick semantics, run/press…).
- `.psim` backward compatibility: all new fields optional; old files load unchanged.

## 4. Implementation phases (integrated, each shippable)

- **P1 — Visual quality (G1, G2, G7):** glossy3-layer strokes (round caps,
  outline+body+highlight w/ translate gloss), junction dots at endpoints,
  7-color palette (+yellow `#e8c547`, orange `#e07b39`, gray `#8b93a1`),
  native `<title>` tooltips `{device} · terminal {label}`.
- **P2 — Settings panel (G3, G4, G6, G10):** thickness (1–4 px scale),
  wire type (power/control/signal/data ↔ suggested color), routing mode
  toggle, endpoints with terminal names, bends count + Clear button,
  explicit Delete, info block (length, color name).
- **P3 — Smart routing (G5):** `routing.ts` with straight|ortho modes;
  on create: if segment intersects a device bbox → insert bends around it
  (candidate L/Z paths scored: no-rect-hit, then fewest crossings with
  existing wires, then shortest); preview follows same router; manual bends
  remain fully editable afterwards.
- **P4 — Interaction polish (G8, G9):** term kinds + compatibility rules
  (live↔live output warn, DC↔AC warn) via `notice` toast on create (allow,
  don't block — pending answer); copy style (Ctrl+C) / paste style (Ctrl+V)
  on selected wire.

Exit criteria per phase: tsc clean · all tests green (grow:70 → ~85+) ·
vite build · live Pages redeploy · existing features (drag, bends, colors,
undo, psim) unbroken.

## 5. Compatibility rules draft (P4)

Kinds per terminal (from device type): `pwr+` (source/battery +, L),
`gnd` (source −, PE, N), `sig` (contacts/coils/lamps/PLC/IO…).
Rules (warn via toast, connection allowed unless answered otherwise):
1. `pwr+` ↔ `pwr+` (two live outputs) → "⚠ two supply outputs connected".
2. DC source ↔ AC source terminal → "⚠ DC/AC domains mixed".
3. everything else → silent (incl. gnd↔gnd = normal common ground).

## 6. Open questions (asked via ask_user)
1. Visual depth:2.5D glossy (recommended) vs full WebGL3D.
2. Routing: manual+ortho+auto-avoid (recommended) vs manual-only.
3. Compat: warn-but-allow (recommended) vs hard block.
