import { describe, expect, it } from "vitest";
import { buildMilkSalesDashboardModel } from "./build-dashboard-model";
import { buildMilkSalesTableConfig } from "./build-table-config";
import type { MilkSalesApiRecord } from "./types";

const records: MilkSalesApiRecord[] = [
  {
    avg_bact_obs: 4.8,
    avg_fat: 4.1,
    avg_prot: 3.42,
    avg_somatic: 190,
    date_only: "Sun, 15 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко 1 сорта",
    total_weight: 8361,
  },
  {
    avg_bact_obs: 5,
    avg_fat: 3.49,
    avg_prot: 3.26,
    avg_somatic: 178,
    date_only: "Sun, 15 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко высшего сорта",
    total_weight: 146778,
  },
  {
    avg_bact_obs: 5,
    avg_fat: 4.1,
    avg_prot: 3.4,
    avg_somatic: 191,
    date_only: "Mon, 16 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко 1 сорта",
    total_weight: 3253,
  },
  {
    avg_bact_obs: 5,
    avg_fat: 3.46,
    avg_prot: 3.21,
    avg_somatic: 180,
    date_only: "Mon, 16 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко высшего сорта",
    total_weight: 292020,
  },
];

describe("buildMilkSalesDashboardModel", () => {
  it("builds date columns, total sales and per-sort quality rows", () => {
    const model = buildMilkSalesDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-03-15",
      dateTo: "2026-03-16",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-03-15", "2026-03-16"]);
    expect(model.rows[0]).toMatchObject({
      key: "total-weight",
      label: "Реализовано всего",
      unit: "кг",
      values: {
        "2026-03-15": 155139,
        "2026-03-16": 295273,
      },
    });
    expect(model.rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: "Молоко 1 сорта",
          unit: "кг",
          values: {
            "2026-03-15": 8361,
            "2026-03-16": 3253,
          },
        }),
        expect.objectContaining({
          label: "жир",
          unit: "%",
          values: {
            "2026-03-15": 4.1,
            "2026-03-16": 4.1,
          },
        }),
        expect.objectContaining({
          label: "белок",
          unit: "%",
          values: {
            "2026-03-15": 3.42,
            "2026-03-16": 3.4,
          },
        }),
      ]),
    );
  });

  it("exposes a table config for the milk sales module", () => {
    const model = buildMilkSalesDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-03-15",
      dateTo: "2026-03-16",
    });

    const config = buildMilkSalesTableConfig(model);

    expect(config.persistenceId).toBe("dairy-milk-sales-Аршиновка");
    expect(config.columns.map((column) => column.id)).toEqual([
      "label",
      "unit",
      "2026-03-15",
      "2026-03-16",
    ]);
    expect(config.rows).toHaveLength(model.rows.length);
  });
});
