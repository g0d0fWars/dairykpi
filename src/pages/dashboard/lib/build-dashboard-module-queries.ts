import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleCardDefinition } from "@/widgets/dashboard-module-stack/module-card-definition";

export type DashboardView = "tables" | "analytics";

function isDashboardModuleQueryEnabled(
  activeView: DashboardView,
  definition: DashboardDataModuleCardDefinition,
) {
  return activeView === "tables" || Boolean(definition.renderAnalytics);
}

export function buildDashboardModuleQueries({
  modules,
  filters,
  activeView,
}: {
  modules: readonly DashboardDataModuleCardDefinition[];
  filters: DashboardFilters;
  activeView: DashboardView;
}) {
  return modules.map((definition) => ({
    ...definition.createQuery(filters),
    enabled: isDashboardModuleQueryEnabled(activeView, definition),
  }));
}
