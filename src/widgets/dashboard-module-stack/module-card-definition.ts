import type { ReactNode } from "react";
import type { QueryClient } from "@tanstack/react-query";
import type { DashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  DashboardDataModuleDefinition,
  DashboardModuleDisplayConfig,
  DashboardModuleModelBase,
} from "@/shared/reporting/module-definition";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

export type DashboardTablePermissions = {
  canEditBullsForSaleBalance: boolean;
};

export type DashboardTableConfigBuildContext = {
  queryClient: QueryClient;
  permissions: DashboardTablePermissions;
};

export type DashboardDataModuleCardDefinition<
  TData = unknown,
  TModel extends DashboardModuleModelBase = DashboardModuleModelBase,
> = {
  id: string;
  title: string;
  display?: DashboardModuleDisplayConfig;
  availability: "data";
  createQuery(filters: DashboardFilters): DashboardQueryOptions<TData>;
  buildModel(input: { data: TData | undefined; filters: DashboardFilters }): TModel;
  buildTableConfig(model: TModel, context?: DashboardTableConfigBuildContext): ReportTableConfig;
  renderChart?(input: { model: TModel; isLoading: boolean }): ReactNode;
  renderAnalytics?(input: {
    data: TData | undefined;
    filters: DashboardFilters;
    isLoading: boolean;
    error: string | null;
    onBack: () => void;
  }): ReactNode;
};

export type DashboardDataModuleQueryState = {
  data: unknown | undefined;
  error: unknown;
  isFetching: boolean;
  isLoading: boolean;
};

export type DashboardModuleQueryStateMap = Record<
  string,
  DashboardDataModuleQueryState | undefined
>;

export type DashboardPlaceholderModuleCardDefinition = {
  id: string;
  title: string;
  display?: DashboardModuleDisplayConfig;
  availability: "placeholder";
  renderPlaceholder: () => ReactNode;
};

export type DashboardModuleCardDefinition =
  | DashboardDataModuleCardDefinition
  | DashboardPlaceholderModuleCardDefinition;

function assertUniqueDashboardModuleIds(modules: readonly DashboardModuleCardDefinition[]) {
  const moduleIds = new Set<string>();

  for (const module of modules) {
    if (moduleIds.has(module.id)) {
      throw new Error(`Duplicate dashboard module id: ${module.id}`);
    }

    moduleIds.add(module.id);
  }
}

export function defineDashboardModuleCatalog<
  TModules extends readonly DashboardModuleCardDefinition[],
>(modules: TModules) {
  if (import.meta.env.DEV) {
    assertUniqueDashboardModuleIds(modules);
  }

  return modules;
}

type DashboardDataCardOptions<TData, TModel extends DashboardModuleModelBase> = {
  display?: DashboardModuleDisplayConfig;
  renderChart?: (input: { model: TModel; isLoading: boolean }) => ReactNode;
  renderAnalytics?: DashboardDataModuleCardDefinition<TData, TModel>["renderAnalytics"];
};

type DashboardDataModuleDefinitionWithRenderers<
  TData,
  TModel extends DashboardModuleModelBase,
> = DashboardDataModuleDefinition<TData, TModel, DashboardTableConfigBuildContext> &
  Pick<DashboardDataModuleCardDefinition<TData, TModel>, "renderChart" | "renderAnalytics">;

export function createDashboardDataCardDefinition<TData, TModel extends DashboardModuleModelBase>(
  definition: DashboardDataModuleDefinitionWithRenderers<TData, TModel>,
  options?: DashboardDataCardOptions<TData, TModel>,
): DashboardDataModuleCardDefinition<TData, TModel> {
  const renderChart = options?.renderChart ?? definition.renderChart;
  const renderAnalytics = options?.renderAnalytics ?? definition.renderAnalytics;

  return {
    ...definition,
    display: options?.display ?? definition.display,
    renderChart,
    renderAnalytics,
  };
}

type DashboardAnalyticsRendererDefinition = {
  renderAnalytics?(input: {
    data: unknown | undefined;
    filters: DashboardFilters;
    isLoading: boolean;
    error: string | null;
    onBack: () => void;
  }): ReactNode;
};

export function renderDashboardModuleAnalytics(
  definition: DashboardAnalyticsRendererDefinition,
  input: {
    data: unknown | undefined;
    filters: DashboardFilters;
    isLoading: boolean;
    error: string | null;
    onBack: () => void;
  },
) {
  return definition.renderAnalytics?.({
    ...input,
  });
}
