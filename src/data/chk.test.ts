import { describe, expect, it } from "vitest";
import { LIBRARY, matches, termsOf } from "./library";
import { AR } from "../i18n/components";
describe("chk", () => {
  it("and-gate present", () => {
    const item = LIBRARY.find((l) => l.type === "and-gate");
    console.log("item", JSON.stringify(item));
    console.log("AR", JSON.stringify(AR["and-gate"]));
    console.log("matches", item ? matches(item, "AND gate") : "no item");
    console.log("terms", termsOf("and-gate"));
    console.log("types with and:", LIBRARY.filter((l) => l.type.includes("and") || l.label.toLowerCase().includes("and")).map((l) => l.type));
    expect(item).toBeTruthy();
  });
});
