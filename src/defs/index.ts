// Component registry (§16: unified system for managing components).
// Assembles the three slices that exist today:
//   data  → data/library.ts (LIBRARY: labels, categories, terms, kinds)
//   i18n  → i18n/components.ts (Arabic names for bilingual search)
//   props → defs/fields.ts (schema-driven property fields)
// Future slices (model3d, sim) attach here as additional maps — never by
// importing art or solver code into this module's dependencies.
import { LIBRARY, type LibItem } from "../data/library";
import { AR, type ArName } from "../i18n/components";
import { PARAM_FIELDS, SPECIAL_PANELS } from "./fields";
import type { ComponentDef } from "./types";

export type { ComponentDef, ParamField } from "./types";
export { PARAM_FIELDS, SPECIAL_PANELS } from "./fields";

const byType = new Map<string, LibItem>(LIBRARY.map((l) => [l.type, l]));

/** Full definition for a known type; null for unknown strings. */
export function defFor(type: string): ComponentDef | null {
  const item = byType.get(type);
  if (!item) return null;
  return { type, fields: PARAM_FIELDS[type] ?? [] };
}

/** Arabic name for bilingual search (falls back to English label). */
export function arNameOf(type: string): ArName {
  return AR[type] ?? { label: byType.get(type)?.label ?? type };
}

/** true when the type has a specialised (non-schema) properties panel. */
export function hasSpecialPanel(type: string): boolean {
  return (SPECIAL_PANELS as readonly string[]).includes(type);
}
