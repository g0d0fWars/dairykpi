import { describe, expect, it } from "vitest";
import {
  buildCullingDashboardModel,
  buildCullingTrendSeries,
} from "./build-dashboard-model";
import { cullingModuleDefinition } from "../config/module";
import { createComingSoonModule } from "@/pages/dashboard/config/create-coming-soon-module";

const records = [
  {
    id: 134,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dead_cows: 2,
    dead_fresh_cows: 1,
    dead_no_bred: 0,
    dead_pregnant_heifer: 1,
    dead_heifers: 3,
    dead_bulls: 4,
    culled_cows: 11,
    culled_fresh_cows: 3,
    culled_no_bred: 1,
    culled_pregnant_heifer: 2,
    culled_heifers: 6,
    culled_bulls: 29,
  },
  {
    id: 133,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dead_cows: 0,
    dead_fresh_cows: 0,
    dead_no_bred: 0,
    dead_pregnant_heifer: 0,
    dead_heifers: 0,
    dead_bulls: 0,
    culled_cows: 0,
    culled_fresh_cows: 0,
    culled_no_bred: 0,
    culled_pregnant_heifer: 0,
    culled_heifers: 0,
    culled_bulls: 0,
  },
] as const;

describe("buildCullingDashboardModel", () => {
  it("preserves highlighted meat plant rows in the shared table config", () => {
    const model = buildCullingDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-13",
    });

    const config = cullingModuleDefinition.buildTableConfig(model);
    const highlightedRow = config.rows.find((row) =>
      row.label.includes("Мясокомбинат"),
    );

    expect(highlightedRow?.tone).toBe("highlight");
  });

  it("builds a placeholder-only report definition without query wiring", () => {
    const report = createComingSoonModule({
      id: "milk-yield",
      title: "Надой",
    });

    expect(report.availability).toBe("placeholder");
    expect(report.id).toBe("milk-yield");
  });

  it("maps API fields into the formatted culling report rows", () => {
    const model = buildCullingDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-15",
    });

    expect(model.hasData).toBe(true);
    expect(model.dateColumns).toEqual(["2026-04-13", "2026-04-14", "2026-04-15"]);
    expect(model.rows).toHaveLength(24);

    expect(model.rows[0]).toMatchObject({
      key: "dead_total",
      label: "Падеж",
      level: 0,
      variant: "section",
      values: {
        "2026-04-13": 10,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[4]).toMatchObject({
      key: "dead_productive_cows",
      label: "продуктивные коровы (иные категории)",
      level: 1,
      variant: "default",
      values: {
        "2026-04-13": 1,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[8]).toMatchObject({
      key: "culled_total",
      label: "Реализация КРС",
      level: 0,
      variant: "section",
      values: {
        "2026-04-13": 48,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[9]).toMatchObject({
      key: "culled_cows",
      label: "коровы внеплановая выбраковка",
      level: 1,
      variant: "emphasis",
      values: {
        "2026-04-13": 11,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[11]).toMatchObject({
      key: "culled_productive_cows",
      label: "иные продуктивные коровы",
      level: 1,
      variant: "default",
      values: {
        "2026-04-13": 7,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[13]).toMatchObject({
      key: "planned_culled_cows_to_meat",
      label: "коровы плановая выбраковка на Мясокомбинат",
      level: 1,
      variant: "highlight",
      values: {
        "2026-04-13": null,
        "2026-04-14": null,
        "2026-04-15": null,
      },
    });

    expect(model.rows[17]).toMatchObject({
      key: "planned_culled_pregnant_heifer_to_meat",
      label: "нетели плановая выбраковка на Мясокомбинат",
      level: 1,
      variant: "highlight",
      values: {
        "2026-04-13": null,
        "2026-04-14": null,
        "2026-04-15": null,
      },
    });

    expect(model.rows[18]).toMatchObject({
      key: "culled_heifers",
      label: "телки (до 18мес)",
      level: 1,
      variant: "emphasis",
      values: {
        "2026-04-13": 6,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });

    expect(model.rows[19]).toMatchObject({
      key: "culled_heifers_0_2",
      label: "в т.ч. телки 0-2",
      level: 2,
      variant: "default",
    });

    expect(model.rows[23]).toMatchObject({
      key: "culled_bulls",
      label: "бычки (до 12мес)",
      level: 1,
      variant: "default",
      values: {
        "2026-04-13": 29,
        "2026-04-14": 0,
        "2026-04-15": null,
      },
    });
  });

  it("returns an empty state model when the selected farm has no culling records", () => {
    const model = buildCullingDashboardModel({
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

describe("buildCullingTrendSeries", () => {
  it("builds one chart series per culling metric row", () => {
    const model = buildCullingDashboardModel({
      records,
      farm: "Аршиновка",
      dateFrom: "2026-04-13",
      dateTo: "2026-04-15",
    });

    const series = buildCullingTrendSeries(model);

    expect(series).toHaveLength(24);
    expect(series[0]).toEqual({
      id: "dead_total",
      name: "Падеж",
      data: [10, 0, null],
    });

    expect(series[8]).toEqual({
      id: "culled_total",
      name: "Реализация КРС",
      data: [48, 0, null],
    });
  });
});
