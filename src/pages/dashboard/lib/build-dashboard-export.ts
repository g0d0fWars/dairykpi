import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ExcelExportSheet } from "@/shared/reporting/excel-export";
import type { DashboardModuleCardDefinition } from "@/widgets/dashboard-module-stack/module-card-definition";

export type DashboardExportModuleState = {
  data: unknown;
  isLoading: boolean;
};

export type DashboardExportModuleStateMap = Record<
  string,
  DashboardExportModuleState | undefined
>;

export function buildDashboardExportSheets({
  modules,
  moduleStates,
  filters,
}: {
  modules: readonly DashboardModuleCardDefinition[];
  moduleStates: DashboardExportModuleStateMap;
  filters: DashboardFilters;
}): ExcelExportSheet[] {
  return modules.flatMap((definition) => {
    if (definition.availability !== "data") {
      return [];
    }

    const moduleState = moduleStates[definition.id];

    if (!moduleState || moduleState.isLoading) {
      return [];
    }

    const model = definition.buildModel({
      data: moduleState.data,
      filters,
    });
    const table = definition.buildTableConfig(model);

    if (table.rows.length === 0) {
      return [];
    }

    return [{ sheetName: definition.title, table }];
  });
}
