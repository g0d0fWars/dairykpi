import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchHealthRecords } from "../api/fetch-records";
import { buildHealthDashboardModel } from "../model/build-dashboard-model";
import { buildHealthTableConfig } from "../model/build-table-config";
import type { HealthDashboardModel } from "../model/types";

export const healthModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchHealthRecords>>,
  HealthDashboardModel
>({
  id: "health",
  title: "Здоровье стада",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["health", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchHealthRecords(filters),
    };
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchHealthRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    return buildHealthDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildHealthTableConfig,
});
