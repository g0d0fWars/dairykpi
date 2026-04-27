import { describe, expect, it } from "vitest";
import {
  buildHealthDashboardModel,
  buildHealthTrendSeries,
} from "./build-dashboard-model";
import { healthModuleDefinition } from "../config/module";

const records = [
  {
    id: 42,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    cows_in_hospital: 121,
    lame_cows: 2,
    mast_cows: 103,
    mast_therapy: 76,
    mast_withdrawal: 27,
    mast_new_cases: 16,
    another: 44,
    hospital_remove: 10,
    good_cows_withdrawal: 26,
  },
  {
    id: 43,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    cows_in_hospital: 143,
    lame_cows: 3,
    mast_cows: 96,
    mast_therapy: 62,
    mast_withdrawal: 34,
    mast_new_cases: 10,
    another: 69,
    hospital_remove: 17,
    good_cows_withdrawal: 34,
  },
] as const;

describe("buildHealthDashboardModel", () => {
  it("returns a shared table config with frozen label and unit columns", () => {
    const model = buildHealthDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-13",
    });

    const config = healthModuleDefinition.buildTableConfig(model);

    expect(config.columns[0]?.frozen).toBe(true);
    expect(config.columns[1]?.frozen).toBe(true);
    expect(config.rows[0]?.tone).toBe("section");
  });

  it("maps health API fields into the required report rows", () => {
    const model = buildHealthDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-15",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-04-13", "2026-04-14", "2026-04-15"]);
    expect(model.rows).toHaveLength(10);

    expect(model.rows[0]).toMatchObject({
      key: "cows_in_hospital",
      label: "Всего коров в лечебнице",
      unit: "гол",
      values: {
        "2026-04-13": 121,
        "2026-04-14": 143,
        "2026-04-15": null,
      },
    });

    expect(model.rows[6]).toMatchObject({
      key: "metritis",
      label: "Метрит",
      values: {
        "2026-04-13": null,
        "2026-04-14": null,
        "2026-04-15": null,
      },
    });

    expect(model.rows[9]).toMatchObject({
      key: "good_cows_withdrawal",
      label: "Здоровые, ждущие вывода антибиотиков",
      values: {
        "2026-04-13": 26,
        "2026-04-14": 34,
        "2026-04-15": null,
      },
    });
  });

  it("returns an empty state model when the selected farm has no health records", () => {
    const model = buildHealthDashboardModel({
      records,
      farm: "Сердобск",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-15",
    });

    expect(model.hasData).toBe(false);
    expect(model.emptyTitle).toContain("Сердобск");
    expect(model.rows[0]?.values["2026-04-13"]).toBeNull();
  });
});

describe("buildHealthTrendSeries", () => {
  it("builds one chart series per health metric row", () => {
    const model = buildHealthDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-15",
    });

    const series = buildHealthTrendSeries(model);

    expect(series).toHaveLength(10);
    expect(series[0]).toEqual({
      id: "cows_in_hospital",
      name: "Всего коров в лечебнице",
      data: [121, 143, null],
    });

    expect(series[6]).toEqual({
      id: "metritis",
      name: "Метрит",
      data: [null, null, null],
    });
  });
});
