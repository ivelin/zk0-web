import { describe, expect, it } from "vitest";
import { gaMeasurementId, shouldLoadGa } from "@/lib/analytics";

describe("Google Analytics", () => {
  it("is a no-op when the measurement id is unset or empty", () => {
    expect(shouldLoadGa(undefined)).toBe(false);
    expect(shouldLoadGa("")).toBe(false);
    expect(shouldLoadGa("   ")).toBe(false);
    expect(gaMeasurementId("")).toBe("");
  });

  it("loads when a measurement id is set", () => {
    expect(shouldLoadGa("G-TEST123")).toBe(true);
    expect(gaMeasurementId(" G-TEST123 ")).toBe("G-TEST123");
  });
});
