import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchCowRecords } from "../api/fetch-records";
import { buildHerdDashboardModel } from "../model/build-dashboard-model";
import { buildHerdTableConfig } from "../model/build-table-config";
import type { HerdDashboardModel } from "../model/types";

export const herdModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchCowRecords>>,
  HerdDashboardModel
>({
  id: "herd",
  title: "Поголовье",
  availability: "data",
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["cows", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchCowRecords(filters),
    };
  },
  buildModel({ data, filters }) {
    return buildHerdDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildHerdTableConfig,
});
