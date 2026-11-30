/**
 * art3d public API — procedural3-D component models (§14).
 * Electrical behaviour lives in src/solver and never flows through here;
 * the canvas layer (DeviceGL) is the only renderer of these groups.
 */
export { hasModel3d, buildDeviceGroup, MODELED_TYPES, DEVICE_Z, resistorBands } from "./devices";
export type { GlDevice } from "./devices";
export { thumbOf } from "./thumbs";
export { disposeModel } from "./factories";
