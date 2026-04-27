import { describe, expect, it } from "vitest";
import {
  buildReproductionDashboardModel,
  buildReproductionTrendSeries,
} from "./build-dashboard-model";
import { reproductionModuleDefinition } from "../config/module";

const records = [
  {
    id: 1,
    date: "Mon, 20 Apr 2026 00:00:00 GMT",
    farm: "Наровчат",
    abort: 0,
    bulls_from_cows: 4,
    bulls_from_heifers: 1,
    conception_cows: 0,
    conception_heifers: 14,
    cows_from_cows: 2,
    cows_from_heifers: 13,
    dead_cows: 0,
    dead_heifers: 2,
    preg_rate_cows: 33,
    preg_rate_heifers: 48,
    reproduction_cows: 6,
    reproduction_heifers: 16,
  },
  {
    id: 2,
    date: "Tue, 21 Apr 2026 00:00:00 GMT",
    farm: "Наровчат",
    abort: 1,
    bulls_from_cows: 0,
    bulls_from_heifers: 0,
    conception_cows: 0,
    conception_heifers: 15,
    cows_from_cows: 0,
    cows_from_heifers: 0,
    dead_cows: 0,
    dead_heifers: 0,
    preg_rate_cows: 31,
    preg_rate_heifers: 49,
    reproduction_cows: 0,
    reproduction_heifers: 0,
  },
] as const;

describe("buildReproductionDashboardModel", () => {
  it("maps the report through the shared data-backed contract", () => {
    expect(reproductionModuleDefinition.id).toBe("reproduction");
    expect(reproductionModuleDefinition.availability).toBe("data");
  });

  it("maps reproduction API fields into the herd reproduction report rows", () => {
    const model = buildReproductionDashboardModel({
      records,
      farm: "Наровчат",
      dateFrom: "2026-04-20",
      dateTo: "2026-04-22",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-04-20", "2026-04-21", "2026-04-22"]);
    expect(model.rows).toHaveLength(21);

    expect(model.rows[0]).toMatchObject({
      key: "preg_rate_cows",
      label: "Pregnancy rate Коровы",
      unit: "%",
      values: {
        "2026-04-20": 33,
        "2026-04-21": 31,
        "2026-04-22": null,
      },
    });

    expect(model.rows[2]).toMatchObject({
      key: "conception_total",
      label: "Осеменение",
      values: {
        "2026-04-20": 14,
        "2026-04-21": 15,
        "2026-04-22": null,
      },
    });

    expect(model.rows[5]).toMatchObject({
      key: "reproduction_total",
      label: "Отел",
      values: {
        "2026-04-20": 22,
        "2026-04-21": 0,
        "2026-04-22": null,
      },
    });

    expect(model.rows[8]).toMatchObject({
      key: "offspring_total",
      label: "Приплод",
      values: {
        "2026-04-20": 20,
        "2026-04-21": 0,
        "2026-04-22": null,
      },
    });

    expect(model.rows[17]).toMatchObject({
      key: "stillbirth_total",
      label: "Мертворожденные",
      values: {
        "2026-04-20": 2,
        "2026-04-21": 0,
        "2026-04-22": null,
      },
    });

    expect(model.rows[18]).toMatchObject({
      key: "stillbirth_heifers",
      label: "нетели",
      values: {
        "2026-04-20": 2,
        "2026-04-21": 0,
        "2026-04-22": null,
      },
    });

    expect(model.rows[19]).toMatchObject({
      key: "stillbirth_cows",
      label: "коровы",
      values: {
        "2026-04-20": 0,
        "2026-04-21": 0,
        "2026-04-22": null,
      },
    });

    expect(model.rows[20]).toMatchObject({
      key: "abort",
      label: "Аборт",
      values: {
        "2026-04-20": 0,
        "2026-04-21": 1,
        "2026-04-22": null,
      },
    });
  });

  it("returns an empty state model when the selected farm has no reproduction records", () => {
    const model = buildReproductionDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-20",
      dateTo: "2026-04-22",
    });

    expect(model.hasData).toBe(false);
    expect(model.emptyTitle).toContain("Аршиновка");
    expect(model.rows[0]?.values["2026-04-20"]).toBeNull();
  });
});

describe("buildReproductionTrendSeries", () => {
  it("builds one chart series per reproduction metric row", () => {
    const model = buildReproductionDashboardModel({
      records,
      farm: "Наровчат",
      dateFrom: "2026-04-20",
      dateTo: "2026-04-22",
    });

    const series = buildReproductionTrendSeries(model);

    expect(series).toHaveLength(21);
    expect(series[0]).toEqual({
      id: "preg_rate_cows",
      name: "Pregnancy rate Коровы",
      data: [33, 31, null],
    });

    expect(series[8]).toEqual({
      id: "offspring_total",
      name: "Приплод",
      data: [20, 0, null],
    });

    expect(series[17]).toEqual({
      id: "stillbirth_total",
      name: "Мертворожденные",
      data: [2, 0, null],
    });
  });
});
