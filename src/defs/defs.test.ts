import { describe, expect, it } from "vitest";
import { LIBRARY, matches } from "../data/library";
import { AR } from "../i18n/components";
import { defFor, arNameOf, hasSpecialPanel, PARAM_FIELDS, SPECIAL_PANELS } from "./index";

describe("component registry (§16 unified system)", () => {
  it("every library type has a non-empty Arabic name", () => {
    for (const item of LIBRARY) {
      const ar = AR[item.type];
      expect(ar, `missing ar name for ${item.type}`).toBeTruthy();
      expect(ar!.label.length, `empty ar label for ${item.type}`).toBeGreaterThan(0);
    }
  });

  it("schema fields only reference known types and are self-consistent", () => {
    const known = new Set<string>(LIBRARY.map((l) => l.type as string));
    for (const [type, fields] of Object.entries(PARAM_FIELDS)) {
      expect(known.has(type), `unknown type in PARAM_FIELDS: ${type}`).toBe(true);
      for (const f of fields) {
        if (f.kind === "hint") continue;
        expect(known.has(type)).toBe(true);
        const def = f.def;
        if (f.kind === "select") {
          expect(f.options.some((o) => o.value === def), `${type}.${f.key} def not in options`).toBe(true);
        } else {
          expect(def, `${type}.${f.key} def below min`).toBeGreaterThanOrEqual(
            f.min ?? Number.NEGATIVE_INFINITY,
          );
          expect(def, `${type}.${f.key} def above max`).toBeLessThanOrEqual(
            f.max ?? Number.POSITIVE_INFINITY,
          );
        }
      }
    }
  });

  it("defFor assembles data+i18n+fields; unknown types return null", () => {
    const d = defFor("resistor");
    expect(d).toBeTruthy();
    expect(d!.fields.some((f) => f.kind === "number" && f.key === "r")).toBe(true);
    expect(defFor("no-such-type")).toBeNull();
    expect(arNameOf("resistor").label).toBe("مقاومة");
    expect(arNameOf("no-such-type").label).toBe("no-such-type"); // English fallback
    expect(hasSpecialPanel("vfd")).toBe(true);
    expect(hasSpecialPanel("resistor")).toBe(false);
    expect(SPECIAL_PANELS.length).toBeGreaterThan(0);
  });

  it("search matches Arabic names (bilingual §12)", () => {
    const resistor = LIBRARY.find((l) => l.type === "resistor")!;
    const battery = LIBRARY.find((l) => l.type === "battery")!;
    expect(matches(resistor, "مقاومة")).toBe(true);
    expect(matches(battery, "بطارية")).toBe(true);
    expect(matches(resistor, "بطارية")).toBe(false);
    expect(matches(resistor, "resistor")).toBe(true); // English still works
  });
});
