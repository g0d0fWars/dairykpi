import { useCallback, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  DashboardDataModuleCardDefinition,
  DashboardModuleQueryStateMap,
} from "@/widgets/dashboard-module-stack/module-card-definition";
import { buildDashboardModuleQueries, type DashboardView } from "./build-dashboard-module-queries";

type DashboardModuleQueriesResult = {
  moduleQueryStates: DashboardModuleQueryStateMap;
  isAnyModuleQueryBusy: boolean;
};

export function useDashboardModuleQueries({
  modules,
  filters,
  activeView,
}: {
  modules: readonly DashboardDataModuleCardDefinition[];
  filters: DashboardFilters;
  activeView: DashboardView;
}): DashboardModuleQueriesResult {
  const queries = useMemo(
    () =>
      buildDashboardModuleQueries({
        modules,
        filters,
        activeView,
      }),
    [activeView, filters, modules],
  );
  const combineModuleResults = useCallback(
    (
      results: Array<{ data: unknown; error: unknown; isFetching: boolean; isLoading: boolean }>,
    ) => {
      const moduleQueryStates = Object.fromEntries(
        modules.map((definition, index) => {
          const query = results[index];

          return [
            definition.id,
            {
              data: query?.data,
              error: query?.error ?? null,
              isFetching: Boolean(query?.isFetching),
              isLoading: Boolean(query?.isLoading),
            },
          ];
        }),
      );

      return {
        moduleQueryStates,
        isAnyModuleQueryBusy: results.some((query) => query.isLoading || query.isFetching),
      };
    },
    [modules],
  );

  return useQueries({
    queries,
    combine: combineModuleResults,
  });
}
