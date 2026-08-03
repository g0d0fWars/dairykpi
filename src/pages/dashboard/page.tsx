import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useDashboardFilters } from "@/features/dashboard-filters/use-filters";
import { getDashboardModulesForFarm } from "@/pages/dashboard/config/module-catalog";
import { useAuthPermissions } from "@/shared/auth/use-current-user";
import { DashboardFiltersBar } from "@/widgets/dashboard-filters/DashboardFiltersBar";
import { DashboardHeader } from "@/widgets/dashboard-header/DashboardHeader";
import { DashboardModuleNav } from "@/widgets/dashboard-module-stack/DashboardModuleNav";
import { DashboardModuleStack } from "@/widgets/dashboard-module-stack/DashboardModuleStack";
import { renderDashboardModuleAnalytics } from "@/widgets/dashboard-module-stack/module-card-definition";
import { ScrollToTopButton } from "@/widgets/scroll-to-top/ScrollToTopButton";
import type { DashboardView } from "./lib/build-dashboard-module-queries";
import { buildDashboardExportSheets } from "./lib/build-dashboard-export";
import { useDashboardModuleQueries } from "./lib/use-dashboard-module-queries";
import { useDashboardScheduledRefresh } from "./lib/use-dashboard-scheduled-refresh";

export function DashboardPage() {
  const { filters, updateFilter } = useDashboardFilters();
  const permissions = useAuthPermissions();
  const deferredFilters = useDeferredValue(filters);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [activeView, setActiveView] = useState<DashboardView>("tables");
  const activeModules = useMemo(
    () => getDashboardModulesForFarm(deferredFilters.farm),
    [deferredFilters.farm],
  );
  const dataModules = useMemo(
    () => activeModules.filter((definition) => definition.availability === "data"),
    [activeModules],
  );
  const analyticsModule = useMemo(
    () => dataModules.find((definition) => definition.renderAnalytics),
    [dataModules],
  );
  const resolvedActiveView = activeView === "analytics" && analyticsModule ? "analytics" : "tables";
  const { moduleQueryStates, isAnyModuleQueryBusy } = useDashboardModuleQueries({
    modules: dataModules,
    filters: deferredFilters,
    activeView: resolvedActiveView,
  });
  useDashboardScheduledRefresh({
    modules: dataModules,
    filters: deferredFilters,
  });
  const isModuleStackPending =
    deferredFilters.farm !== filters.farm ||
    deferredFilters.dateFrom !== filters.dateFrom ||
    deferredFilters.dateTo !== filters.dateTo;
  const isExportDisabled = isModuleStackPending || isAnyModuleQueryBusy;
  const isAnalyticsActive = resolvedActiveView === "analytics";
  const analyticsQueryState = analyticsModule ? moduleQueryStates[analyticsModule.id] : undefined;
  const isAnalyticsLoading =
    isModuleStackPending ||
    Boolean(analyticsQueryState?.isLoading || analyticsQueryState?.isFetching);
  const analyticsError =
    analyticsQueryState?.error instanceof Error ? analyticsQueryState.error.message : null;

  const handleExport = useCallback(() => {
    if (isExportDisabled) {
      return;
    }

    const exportSheets = buildDashboardExportSheets({
      modules: dataModules,
      moduleStates: moduleQueryStates,
      filters: deferredFilters,
    });

    if (exportSheets.length === 0) {
      return;
    }

    void import("@/shared/reporting/excel-export")
      .then(({ downloadReportTablesWorkbook }) =>
        downloadReportTablesWorkbook({
          sheets: exportSheets,
          context: deferredFilters,
        }),
      )
      .catch(() => undefined);
  }, [dataModules, deferredFilters, isExportDisabled, moduleQueryStates]);

  const handleToggleAnalytics = useCallback(() => {
    setActiveView((currentView) => (currentView === "analytics" ? "tables" : "analytics"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCloseAnalytics = useCallback(() => {
    setActiveView("tables");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      <DashboardHeader
        onHeightChange={setHeaderHeight}
        moduleNavigation={isAnalyticsActive ? null : <DashboardModuleNav modules={activeModules} />}
      >
        <DashboardFiltersBar
          filters={filters}
          onChange={updateFilter}
          onExport={handleExport}
          isExportDisabled={isExportDisabled}
          isAnalyticsActive={isAnalyticsActive}
          onToggleAnalytics={analyticsModule ? handleToggleAnalytics : undefined}
        />
      </DashboardHeader>

      <main
        aria-busy={isModuleStackPending}
        className="mx-auto flex w-full max-w-480 flex-col gap-3 px-4 py-4 md:px-6 lg:px-8"
        style={{ scrollPaddingTop: headerHeight }}
      >
        {isAnalyticsActive ? (
          <div className="dashboard-analytics-enter">
            {analyticsModule
              ? renderDashboardModuleAnalytics(analyticsModule, {
                  data: analyticsQueryState?.data,
                  filters: deferredFilters,
                  isLoading: isAnalyticsLoading,
                  error: analyticsError,
                  onBack: handleCloseAnalytics,
                })
              : null}
          </div>
        ) : (
          <DashboardModuleStack
            filters={deferredFilters}
            modules={activeModules}
            permissions={permissions}
            moduleQueryStates={moduleQueryStates}
          />
        )}
      </main>

      <ScrollToTopButton />
    </>
  );
}
