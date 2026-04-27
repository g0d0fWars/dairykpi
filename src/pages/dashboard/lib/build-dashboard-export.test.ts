import { describe, expect, it } from "vitest";
import { buildDashboardExportSheets } from "./build-dashboard-export";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardModuleCardDefinition } from "@/widgets/dashboard-module-stack/module-card-definition";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

const filters: DashboardFilters = {
  farm: "Аршиновка",
  dateFrom: "2026-04-13",
  dateTo: "2026-04-14",
};

function createTable(rows: ReportTableConfig["rows"]): ReportTableConfig {
  return {
    persistenceId: "test-table",
    loadingCopy: "Loading",
    emptyTitle: null,
    columns: [
      { id: "metric", title: "Metric", kind: "label", widthPolicy: "label" },
      { id: "unit", title: "Unit", kind: "unit", widthPolicy: "unit" },
      { id: "value", title: "Value", kind: "value", widthPolicy: "metric" },
    ],
    rows,
  };
}

function createDataModule({
  id,
  title,
  rows,
}: {
  id: string;
  title: string;
  rows: ReportTableConfig["rows"];
}): DashboardModuleCardDefinition {
  return {
    id,
    title,
    availability: "data",
    createQuery: () => ({
      queryKey: [id],
      queryFn: async () => id,
    }),
    buildModel: ({ data }) => ({
      hasData: Boolean(data),
      emptyTitle: null,
    }),
    buildTableConfig: (model) => createTable(model.hasData ? rows : []),
  };
}

describe("buildDashboardExportSheets", () => {
  it("builds sheets only for loaded data modules with table rows", () => {
    const modules: DashboardModuleCardDefinition[] = [
      createDataModule({
        id: "herd",
        title: "Herd",
        rows: [
          {
            id: "total",
            label: "Total cows",
            unit: "heads",
            level: 0,
            tone: "section",
            values: { value: 10 },
          },
        ],
      }),
      createDataModule({
        id: "loading",
        title: "Loading module",
        rows: [
          {
            id: "loading-row",
            label: "Loading row",
            unit: "heads",
            level: 0,
            tone: "default",
            values: { value: 1 },
          },
        ],
      }),
      createDataModule({
        id: "empty",
        title: "Empty module",
        rows: [],
      }),
      {
        id: "placeholder",
        title: "Placeholder",
        availability: "placeholder",
        renderPlaceholder: () => null,
      },
    ];

    const sheets = buildDashboardExportSheets({
      modules,
      filters,
      moduleStates: {
        herd: { data: "loaded", isLoading: false },
        loading: { data: "loaded", isLoading: true },
        empty: { data: undefined, isLoading: false },
      },
    });

    expect(sheets).toHaveLength(1);
    expect(sheets[0]?.sheetName).toBe("Herd");
    expect(sheets[0]?.table.rows.map((row) => row.id)).toEqual(["total"]);
  });
});
