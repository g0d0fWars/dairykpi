import { describe, expect, it } from "vitest";
import { DASHBOARD_TABLE_PERSISTENCE } from "./tabulator-persistence";

describe("DASHBOARD_TABLE_PERSISTENCE", () => {
  it("does not persist resized column widths", () => {
    expect(DASHBOARD_TABLE_PERSISTENCE.columns).not.toContain("width");
  });

  it("keeps sort and filter persistence enabled", () => {
    expect(DASHBOARD_TABLE_PERSISTENCE.sort).toBe(true);
    expect(DASHBOARD_TABLE_PERSISTENCE.filter).toBe(true);
  });
});
