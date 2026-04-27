import { describe, expect, it } from "vitest";
import {
  buildHerdDashboardModel,
  buildHerdTotalAxisBounds,
  buildHerdTrendChartData,
  buildHerdTrendSeries,
} from "./build-dashboard-model";
import { herdModuleDefinition } from "../config/module";

const records = [
  {
    id: 15,
    date: "Sat, 11 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9162,
    heifers_0_2: 696,
    heifers_2_6: 1416,
    heifers_6_12: 182,
    heifers_12_18: 2,
    pregnant_heifer: 196,
    only_cows: 6609,
    milk_cows: 5957,
    dry_cows: 653,
  },
  {
    id: 14,
    date: "Sun, 12 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9185,
    heifers_0_2: 698,
    heifers_2_6: 1421,
    heifers_6_12: 190,
    heifers_12_18: 2,
    pregnant_heifer: 182,
    only_cows: 6623,
    milk_cows: 5981,
    dry_cows: 644,
  },
  {
    id: 9,
    date: "Sun, 12 Apr 2026 00:00:00 GMT",
    farm: "Сердобск",
    total_cows: 20323,
    heifers_0_2: 1190,
    heifers_2_6: 1815,
    heifers_6_12: 3095,
    heifers_12_18: 1452,
    pregnant_heifer: 2626,
    only_cows: 10073,
    milk_cows: 8937,
    dry_cows: 1131,
  },
] as const;

const zeroTotalRecords = [
  {
    id: 16,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 0,
    heifers_0_2: 0,
    heifers_2_6: 0,
    heifers_6_12: 0,
    heifers_12_18: 0,
    pregnant_heifer: 0,
    only_cows: 0,
    milk_cows: 0,
    dry_cows: 0,
  },
] as const;

describe("buildHerdDashboardModel", () => {
  it("exposes a data-backed herd report contract with table config", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-11",
      dateTo: "2026-04-11",
    });

    const config = herdModuleDefinition.buildTableConfig(model);

    expect(herdModuleDefinition.id).toBe("herd");
    expect(herdModuleDefinition.availability).toBe("data");
    expect(config.persistenceId).toBe("dairy-herd-Аршиновка");
    expect(config.rows[0]?.label).toBe("Поголовье КРС-всего");
  });

  it("maps API fields into report rows for the selected farm and date range", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-11",
      dateTo: "2026-04-13",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-04-11", "2026-04-12", "2026-04-13"]);
    expect(model.rows).toHaveLength(9);

    expect(model.rows[0]).toMatchObject({
      key: "total_cows",
      label: "Поголовье КРС-всего",
      level: 0,
      unit: "гол",
      values: {
        "2026-04-11": 9162,
        "2026-04-12": 9185,
        "2026-04-13": null,
      },
    });
    expect(model.rows[1]).toMatchObject({
      key: "heifers_0_2",
      level: 1,
    });
    expect(model.rows[6]).toMatchObject({
      key: "only_cows",
      level: 0,
    });

    expect(model.rows[7]).toMatchObject({
      key: "milk_cows",
      label: "Дойных коров",
      level: 1,
      values: {
        "2026-04-11": 5957,
        "2026-04-12": 5981,
        "2026-04-13": null,
      },
    });
  });

  it("returns an empty state model when the selected farm has no records", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: "Мегаферма",
      dateFrom: "2026-04-11",
      dateTo: "2026-04-13",
    });

    expect(model.hasData).toBe(false);
    expect(model.emptyTitle).toContain("Мегаферма");
    expect(model.rows[0]?.values["2026-04-11"]).toBeNull();
  });
});

describe("buildHerdTrendSeries", () => {
  it("builds 100% herd composition series in the configured order", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-11",
      dateTo: "2026-04-13",
    });

    const series = buildHerdTrendSeries(model);

    expect(series).toHaveLength(9);
    expect(series.map((item) => item.id)).toEqual([
      "total_cows",
      "heifers_0_2",
      "heifers_2_6",
      "heifers_6_12",
      "heifers_12_18",
      "pregnant_heifer",
      "only_cows",
      "milk_cows",
      "dry_cows",
    ]);

    expect(series[0]).toEqual({
      id: "total_cows",
      name: "Поголовье КРС-всего",
      data: [100, 100, null],
    });
    expect(series[1]).toEqual({
      id: "heifers_0_2",
      name: "Телки 0-2",
      data: [696 / 9162 * 100, 698 / 9185 * 100, null],
    });
    expect(series[5]).toEqual({
      id: "pregnant_heifer",
      name: "Нетели",
      data: [196 / 9162 * 100, 182 / 9185 * 100, null],
    });
    expect(series[6]).toEqual({
      id: "only_cows",
      name: "Коровы",
      data: [6609 / 9162 * 100, 6623 / 9185 * 100, null],
    });
    expect(series[7]?.data[0]).toBeCloseTo((5957 / 9162) * 100, 6);
    expect(series[8]?.data[1]).toBeCloseTo((644 / 9185) * 100, 6);
  });

  it("returns null percentages when the total herd size is zero", () => {
    const model = buildHerdDashboardModel({
      records: zeroTotalRecords,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-13",
    });

    const series = buildHerdTrendSeries(model);

    expect(series).toHaveLength(9);
    expect(series.every((item) => item.data[0] === null)).toBe(true);
  });
});

describe("buildHerdTrendChartData", () => {
  it("builds herd chart data with total herd values and daily deltas", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: records[0]!.farm,
      dateFrom: "2026-04-11",
      dateTo: "2026-04-13",
    });

    const chartData = buildHerdTrendChartData(model);
    const totalCowsLabel = model.rows.find((row) => row.key === "total_cows")?.label;
    const heifers02Label = model.rows.find((row) => row.key === "heifers_0_2")?.label;
    const pregnantHeiferLabel = model.rows.find((row) => row.key === "pregnant_heifer")?.label;
    const onlyCowsLabel = model.rows.find((row) => row.key === "only_cows")?.label;

    expect(chartData.totalHerd).toEqual({
      name: model.rows[0]?.label,
      data: [9162, 9185, null],
    });
    expect(chartData.totalHerdDelta).toEqual([null, 23, null]);
    expect(chartData.composition[0]).toEqual({
      id: "total_cows",
      name: totalCowsLabel,
      percentages: [100, 100, null],
      indexPercentages: [100, 9185 / 9162 * 100, null],
      values: [9162, 9185, null],
    });
    expect(chartData.composition[1]).toEqual({
      id: "heifers_0_2",
      name: heifers02Label,
      percentages: [696 / 9162 * 100, 698 / 9185 * 100, null],
      indexPercentages: [100, 698 / 696 * 100, null],
      values: [696, 698, null],
    });
    expect(chartData.composition[5]).toEqual({
      id: "pregnant_heifer",
      name: pregnantHeiferLabel,
      percentages: [196 / 9162 * 100, 182 / 9185 * 100, null],
      indexPercentages: [100, 182 / 196 * 100, null],
      values: [196, 182, null],
    });
    expect(chartData.composition[6]).toEqual({
      id: "only_cows",
      name: onlyCowsLabel,
      percentages: [6609 / 9162 * 100, 6623 / 9185 * 100, null],
      indexPercentages: [100, 6623 / 6609 * 100, null],
      values: [6609, 6623, null],
    });
  });

  it("keeps total herd deltas null when adjacent total values are missing", () => {
    const model = buildHerdDashboardModel({
      records: zeroTotalRecords,
      farm: zeroTotalRecords[0]!.farm,
      dateFrom: "2026-04-13",
      dateTo: "2026-04-13",
    });

    const chartData = buildHerdTrendChartData(model);

    expect(chartData.totalHerd.data).toEqual([0]);
    expect(chartData.totalHerdDelta).toEqual([null]);
    expect(chartData.composition.every((item) => item.percentages[0] === null)).toBe(true);
    expect(chartData.composition.every((item) => item.indexPercentages[0] === null)).toBe(true);
    expect(chartData.composition.every((item) => item.values[0] === 0)).toBe(true);
  });
});

describe("buildHerdTotalAxisBounds", () => {
  it("builds a focused axis range around the observed herd totals", () => {
    expect(buildHerdTotalAxisBounds([9162, 9185, null])).toEqual({
      min: 9152,
      max: 9195,
    });
  });

  it("adds padding when all totals are the same", () => {
    expect(buildHerdTotalAxisBounds([20323, 20323])).toEqual({
      min: 19713,
      max: 20933,
    });
  });
});
