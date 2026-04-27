import { describe, expect, it } from "vitest";
import { divideKnownValues, roundMetric, sumKnownValues } from "./metric-math";

describe("reporting metric math", () => {
  it("rounds dashboard metrics to two decimals", () => {
    expect(roundMetric(12.345)).toBe(12.35);
    expect(roundMetric(12.344)).toBe(12.34);
  });

  it("sums only known values and returns null when nothing is known", () => {
    expect(sumKnownValues([1, null, 2, undefined, 3])).toBe(6);
    expect(sumKnownValues([null, undefined])).toBeNull();
  });

  it("divides only valid known values", () => {
    expect(divideKnownValues(10, 4)).toBe(2.5);
    expect(divideKnownValues(null, 4)).toBeNull();
    expect(divideKnownValues(10, null)).toBeNull();
    expect(divideKnownValues(10, 0)).toBeNull();
  });
});
