import { describe, expect, it } from "vitest";
import { buildMilkYieldDashboardModel } from "./build-dashboard-model";
import { milkYieldModuleDefinition } from "../config/module";

const milkingRecords = [
  {
    id: 1,
    date: "Sat, 18 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 1,
    cows: 10,
    first_milking: 100,
    second_milking: 110,
    third_milking: 120,
    milk_per_cow: 33,
  },
  {
    id: 2,
    date: "Sat, 18 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 2,
    cows: 5,
    first_milking: 50,
    second_milking: 60,
    third_milking: 70,
    milk_per_cow: 36,
  },
  {
    id: 3,
    date: "Sat, 18 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 3,
    cows: 2,
    first_milking: 20,
    second_milking: 30,
    third_milking: 40,
    milk_per_cow: 45,
  },
  {
    id: 4,
    date: "Sun, 19 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 1,
    cows: 10,
    first_milking: 90,
    second_milking: 100,
    third_milking: 110,
    milk_per_cow: 30,
  },
  {
    id: 5,
    date: "Sun, 19 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 2,
    cows: 5,
    first_milking: 40,
    second_milking: 50,
    third_milking: 60,
    milk_per_cow: 30,
  },
  {
    id: 6,
    date: "Sun, 19 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 3,
    cows: 2,
    first_milking: null,
    second_milking: 25,
    third_milking: 35,
    milk_per_cow: 30,
  },
] as const;

const additionalMilkingRecords = [
  {
    id: 11,
    date: "Sat, 18 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    feed_calves: 1480,
    lact_days: 175,
  },
  {
    id: 12,
    date: "Sun, 19 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    feed_calves: 1496,
    lact_days: 176,
  },
] as const;

const cowRecords = [
  {
    id: 21,
    date: "Sat, 18 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9200,
    heifers_0_2: 700,
    heifers_2_6: 1420,
    heifers_6_12: 200,
    heifers_12_18: 5,
    pregnant_heifer: 210,
    only_cows: 20,
    milk_cows: 17,
    dry_cows: 3,
  },
  {
    id: 22,
    date: "Sun, 19 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9210,
    heifers_0_2: 705,
    heifers_2_6: 1425,
    heifers_6_12: 205,
    heifers_12_18: 5,
    pregnant_heifer: 205,
    only_cows: 15,
    milk_cows: 17,
    dry_cows: 4,
  },
] as const;

describe("buildMilkYieldDashboardModel", () => {
  it("exposes a data-backed milk-yield report contract with table config", () => {
    const model = buildMilkYieldDashboardModel({
      milkingRecords,
      additionalMilkingRecords,
      cowRecords,
      farm: "Аршиновка",
      dateFrom: "2026-04-18",
      dateTo: "2026-04-18",
    });

    const config = milkYieldModuleDefinition.buildTableConfig(model);

    expect(milkYieldModuleDefinition.id).toBe("milk-yield");
    expect(milkYieldModuleDefinition.availability).toBe("data");
    expect(config.persistenceId).toBe("dairy-milk-yield-Аршиновка");
    expect(config.rows[0]?.label).toBe("Валовой надой суточный");
  });

  it("aggregates daily milk rows from milking, additional milking and cows records", () => {
    const model = buildMilkYieldDashboardModel({
      milkingRecords,
      additionalMilkingRecords,
      cowRecords,
      farm: "Аршиновка",
      dateFrom: "2026-04-18",
      dateTo: "2026-04-19",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-04-18", "2026-04-19"]);
    expect(model.rows).toHaveLength(34);

    expect(model.rows[0]).toMatchObject({
      key: "gross_daily_total",
      label: "Валовой надой суточный",
      unit: "кг",
      values: {
        "2026-04-18": 600,
        "2026-04-19": 510,
      },
    });
    expect(model.rows[1]).toMatchObject({
      key: "daily_delta",
      label: "Изменение по сравнению с пред.днем",
      values: {
        "2026-04-18": null,
        "2026-04-19": -90,
      },
    });
    expect(model.rows[2]).toMatchObject({
      key: "dmb_1_total",
      label: "надой на ДМБ1",
      values: {
        "2026-04-18": 330,
        "2026-04-19": 300,
      },
    });
    expect(model.rows[9]).toMatchObject({
      key: "dmb_1_cows",
      label: "Всего коров на ДМБ1",
      unit: "гол",
      values: {
        "2026-04-18": 10,
        "2026-04-19": 10,
      },
    });
    expect(model.rows[26]).toMatchObject({
      key: "unsorted_total",
      label: "Надой несортовое молоко",
      values: {
        "2026-04-18": null,
        "2026-04-19": null,
      },
    });
    expect(model.rows[27]).toMatchObject({
      key: "vs_total",
      label: "Надой ВС",
      values: {
        "2026-04-18": null,
        "2026-04-19": null,
      },
    });
    expect(model.rows[29]).toMatchObject({
      key: "average_lact_days",
      label: "СРЕДНИЕ ДНИ В ЛАКТАЦИИ",
      unit: "дни",
      values: {
        "2026-04-18": 175,
        "2026-04-19": 176,
      },
    });
    expect(model.rows[30]).toMatchObject({
      key: "per_milk_cow",
      label: "Надой на 1 д.к.",
      values: {
        "2026-04-18": 35.29,
        "2026-04-19": 30,
      },
    });
    expect(model.rows[31]).toMatchObject({
      key: "per_forage_cow",
      label: "Надой на 1 ф.к.",
      values: {
        "2026-04-18": 30,
        "2026-04-19": 34,
      },
    });
    expect(model.rows[32]).toMatchObject({
      key: "feed_calves",
      label: "Телята на выпойке",
      unit: "гол",
      values: {
        "2026-04-18": 1480,
        "2026-04-19": 1496,
      },
    });
    expect(model.rows[33]).toMatchObject({
      key: "milk_for_calves",
      label: "Молоко на выпойку",
      values: {
        "2026-04-18": null,
        "2026-04-19": null,
      },
    });
  });

  it("returns an empty state model when the selected farm has no milking records", () => {
    const model = buildMilkYieldDashboardModel({
      milkingRecords,
      additionalMilkingRecords,
      cowRecords,
      farm: "Мегаферма",
      dateFrom: "2026-04-18",
      dateTo: "2026-04-19",
    });

    expect(model.hasData).toBe(false);
    expect(model.emptyTitle).toContain("Мегаферма");
    expect(model.rows[0]?.values["2026-04-18"]).toBeNull();
  });
});
