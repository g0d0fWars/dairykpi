import {
  DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
  createDashboardQueryOptions,
} from "@/shared/api/dashboard-query-options";
import {
  toOperationalDashboardFilters,
  type DashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { fetchMilkBalanceRecords } from "../api/fetch-milk-balance-records";
import { fetchMilkSalesRecords } from "../api/fetch-records";
import { buildMilkSalesDashboardModel } from "../model/build-dashboard-model";
import { buildMilkBalanceQueryKey, buildMilkSalesTableConfig } from "../model/build-table-config";
import type { MilkSalesDashboardData, MilkSalesDashboardModel } from "../model/types";

export const milkSalesModuleDefinition = {
  id: "milk-sales",
  title: "Реализация молока",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Реализация молока");

    return createDashboardQueryOptions({
      queryKey: ["milk-sales", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: async ({ client }) => {
        const milkBalanceRecords = await client.ensureQueryData(
          createDashboardQueryOptions({
            queryKey: buildMilkBalanceQueryKey(operationalFilters),
            queryFn: () => fetchMilkBalanceRecords(operationalFilters),
          }),
        );
        const salesRecords = await fetchMilkSalesRecords(operationalFilters);

        return {
          sourceDateFrom: operationalFilters.dateFrom,
          salesRecords,
          milkYieldOneCRecords: [],
          milkForCalvesRecords: [],
          reproductionRecords: [],
          milkBalanceRecords,
        };
      },
      refetchInterval: DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
      refetchIntervalInBackground: true,
    });
  },
  buildModel({ data, filters }) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Реализация молока");

    return buildMilkSalesDashboardModel({
      sourceDateFrom: data?.sourceDateFrom ?? operationalFilters.dateFrom,
      salesRecords: data?.salesRecords ?? [],
      milkYieldOneCRecords: data?.milkYieldOneCRecords ?? [],
      milkForCalvesRecords: data?.milkForCalvesRecords ?? [],
      reproductionRecords: data?.reproductionRecords ?? [],
      milkBalanceRecords: data?.milkBalanceRecords ?? [],
      ...operationalFilters,
    });
  },
  buildTableConfig: buildMilkSalesTableConfig,
} satisfies DashboardDataModuleDefinition<
  MilkSalesDashboardData,
  MilkSalesDashboardModel,
  undefined
>;
