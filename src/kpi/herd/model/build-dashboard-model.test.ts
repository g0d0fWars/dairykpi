import { describe, expect, it } from "vitest";
import { buildHerdDashboardModel } from "./build-dashboard-model";

describe("buildHerdDashboardModel", () => {
  it("returns one value per requested day", () => {
    const model = buildHerdDashboardModel({
      farm: "Аршиновка",
      dateFrom: "2026-04-20",
      dateTo: "2026-04-22",
      records: [
        {
          id: 1,
          farm: "Аршиновка",
          date: "2026-04-20T00:00:00Z",
          total_cows: 100,
          heifers_0_2: 10,
          heifers_2_6: 9,
          heifers_6_12: 8,
          heifers_12_18: 7,
          pregnant_heifer: 6,
          only_cows: 60,
          milk_cows: 50,
          dry_cows: 10,
        },
      ],
    });

    expect(model.dateColumns).toEqual([
      "2026-04-20",
      "2026-04-21",
      "2026-04-22",
    ]);
    expect(model.rows[0]?.values["2026-04-21"]).toBeNull();
  });
});
