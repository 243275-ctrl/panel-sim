// Unified component definition slices (§16: one registry,3-D ≠ electrical).
// The DATA slice (labels/categories/terms/kinds) stays in data/library.ts;
// this module adds the UI/schema/i18n slices keyed by the same DeviceType.
// Later phases attach: model3d (src/art3d) and sim descriptors (src/sim) —
// neither may be imported from here (keep art and solver decoupled).

/** One field of a device's §13 properties panel, driven by schema. */
export type ParamField =
  | {
      key: string;
      kind: "number";
      label: string;
      unit?: string;
      min?: number;
      max?: number;
      step?: number;
      /** fallback when the device has no stored value */
      def: number;
      /** E3 live input: emphasised while the simulation runs */
      live?: boolean;
    }
  | {
      key: string;
      kind: "select";
      label: string;
      options: { value: number; label: string }[];
      def: number;
      live?: boolean;
    }
  | {
      key: string;
      kind: "slider";
      label: string;
      unit?: string;
      min: number;
      max: number;
      step?: number;
      def: number;
      live?: boolean;
    }
  | { kind: "hint"; text: string };

/** Everything the UI needs about one component type, minus data/art/sim. */
export interface ComponentDef {
  type: string;
  /** schema-driven fields rendered by the properties panel */
  fields: ParamField[];
}
