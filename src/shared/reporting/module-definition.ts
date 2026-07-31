import type { DashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

export type DashboardModuleModelBase = {
  hasData: boolean;
  emptyTitle: string | null;
};

export type DashboardModuleVisualKey =
  | "herd"
  | "milk-yield-one-c"
  | "milk-yield"
  | "milk-sales"
  | "reproduction"
  | "culling"
  | "health"
  | "transfer";

export type DashboardModuleDisplayConfig = {
  visualKey?: DashboardModuleVisualKey;
  chartToggleLabel?: string;
  chartHideLabel?: string;
};

export type DashboardDataModuleDefinition<
  TData = unknown,
  TModel extends DashboardModuleModelBase = DashboardModuleModelBase,
  TTableConfigContext = unknown,
> = {
  id: string;
  title: string;
  display?: DashboardModuleDisplayConfig;
  availability: "data";
  createQuery: (filters: DashboardFilters) => DashboardQueryOptions<TData>;
  buildModel: (input: { data: TData | undefined; filters: DashboardFilters }) => TModel;
  buildTableConfig: (model: TModel, context?: TTableConfigContext) => ReportTableConfig;
};
