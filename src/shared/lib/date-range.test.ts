import { describe, expect, it } from "vitest";
import { buildDateColumns } from "./date-range";
import { normalizeApiDate } from "./date-normalization";

describe("dashboard shared date utilities", () => {
  it("builds inclusive date columns", () => {
    expect(buildDateColumns("2026-04-20", "2026-04-22")).toEqual([
      "2026-04-20",
      "2026-04-21",
      "2026-04-22",
    ]);
  });

  it("normalizes API date values", () => {
    expect(normalizeApiDate("2026-04-20T08:15:00.000Z")).toBe("2026-04-20");
  });
});
