import type { Tabulator as TabulatorConstructor } from "tabulator-tables";

type DashboardTabulatorConstructor = typeof TabulatorConstructor;
type DashboardTabulatorModule = {
  default: unknown;
};
type DashboardTabulatorCoreModule = {
  default: DashboardTabulatorConstructor;
};

let dashboardTabulatorLoader: Promise<DashboardTabulatorConstructor> | null = null;

export function loadDashboardTabulator() {
  dashboardTabulatorLoader ??= Promise.all([
    import("tabulator-tables/src/js/core/Tabulator.js") as Promise<DashboardTabulatorCoreModule>,
    import("tabulator-tables/src/js/modules/Filter/Filter.js") as Promise<DashboardTabulatorModule>,
    import("tabulator-tables/src/js/modules/Format/Format.js") as Promise<DashboardTabulatorModule>,
    import(
      "tabulator-tables/src/js/modules/FrozenColumns/FrozenColumns.js"
    ) as Promise<DashboardTabulatorModule>,
    import(
      "tabulator-tables/src/js/modules/MoveRows/MoveRows.js"
    ) as Promise<DashboardTabulatorModule>,
    import(
      "tabulator-tables/src/js/modules/ResizeColumns/ResizeColumns.js"
    ) as Promise<DashboardTabulatorModule>,
    import("tabulator-tables/src/js/modules/Sort/Sort.js") as Promise<DashboardTabulatorModule>,
    import("tabulator-tables/src/js/modules/Edit/Edit.js") as Promise<DashboardTabulatorModule>,
  ]).then(([tabulatorModule, ...modules]) => {
    const Tabulator = tabulatorModule.default;

    Tabulator.registerModule(modules.map((module) => module.default));

    return Tabulator;
  });

  return dashboardTabulatorLoader;
}
