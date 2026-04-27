import { describe, expect, it } from "vitest";
import { buildDashboardApiUrl } from "./dashboard-api-url";

describe("buildDashboardApiUrl", () => {
  it("adds dashboard filters as API query parameters", () => {
    expect(
      buildDashboardApiUrl("/api/v1/dairy_kpi/sales", {
        farm: "Аршиновка",
        dateFrom: "2026-03-15",
        dateTo: "2026-03-23",
      }),
    ).toBe(
      "/api/v1/dairy_kpi/sales?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
    );
  });
});
