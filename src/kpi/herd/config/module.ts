import type { ReactNode } from "react";
import { createElement } from "react";
import { createCowRecordsQueryOptions, type fetchCowRecords } from "@/shared/api/fetch-cow-records";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { buildHerdDashboardModel } from "../model/build-dashboard-model";
import { buildHerdTableConfig } from "../model/build-table-config";
import type { HerdDashboardModel } from "../model/types";
import { HerdAnalyticsView } from "../ui/HerdAnalyticsView";
import { HerdChart } from "../ui/HerdChart";

export const herdModuleDefinition = {
  id: "herd",
  title: "Поголовье",
  display: {
    chartToggleLabel: "Тепловая карта",
    chartHideLabel: "Скрыть карту",
  },
  availability: "data",
  createQuery(filters: DashboardFilters) {
    return createCowRecordsQueryOptions(filters);
  },
  buildModel({ data, filters }) {
    return buildHerdDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildHerdTableConfig,
  renderChart: ({ model, isLoading }) => createElement(HerdChart, { model, isLoading }),
  renderAnalytics: ({ data, filters, isLoading, error, onBack }) =>
    createElement(HerdAnalyticsView, {
      model: buildHerdDashboardModel({
        records: data ?? [],
        ...filters,
      }),
      isLoading,
      error,
      onBack,
    }),
} satisfies DashboardDataModuleDefinition<
  Awaited<ReturnType<typeof fetchCowRecords>>,
  HerdDashboardModel
> & {
  renderChart(input: { model: HerdDashboardModel; isLoading: boolean }): ReactNode;
  renderAnalytics(input: {
    data: Awaited<ReturnType<typeof fetchCowRecords>> | undefined;
    filters: DashboardFilters;
    isLoading: boolean;
    error: string | null;
    onBack: () => void;
  }): ReactNode;
};
