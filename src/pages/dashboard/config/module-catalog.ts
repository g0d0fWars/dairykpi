import { cullingModuleDefinition } from "@/kpi/culling/config/module";
import { healthModuleDefinition } from "@/kpi/health/config/module";
import { herdModuleDefinition } from "@/kpi/herd/config/module";
import { milkSalesModuleDefinition } from "@/kpi/milk-sales/config/module";
import { milkYieldModuleDefinition } from "@/kpi/milk-yield/config/module";
import { milkYieldOneCModuleDefinition } from "@/kpi/milk-yield-one-c/config/module";
import { reproductionModuleDefinition } from "@/kpi/reproduction/config/module";
import { transferModuleDefinition } from "@/kpi/transfer/config/module";
import type { FarmName } from "@/shared/domain/dashboard-filters";
import {
  createDashboardDataCardDefinition,
  defineDashboardModuleCatalog,
} from "@/widgets/dashboard-module-stack/module-card-definition";
import { getDashboardModuleIdsForFarm } from "./farm-module-policy";

export const dashboardModuleCatalog = defineDashboardModuleCatalog([
  createDashboardDataCardDefinition(herdModuleDefinition),
  createDashboardDataCardDefinition(milkYieldOneCModuleDefinition),
  createDashboardDataCardDefinition(milkYieldModuleDefinition),
  createDashboardDataCardDefinition(milkSalesModuleDefinition),
  createDashboardDataCardDefinition(reproductionModuleDefinition),
  createDashboardDataCardDefinition(cullingModuleDefinition),
  createDashboardDataCardDefinition(healthModuleDefinition),
  createDashboardDataCardDefinition(transferModuleDefinition),
]);

export function getDashboardModulesForFarm(farm: FarmName) {
  const enabledModuleIds = new Set<string>(getDashboardModuleIdsForFarm(farm));

  return dashboardModuleCatalog.filter((definition) => enabledModuleIds.has(definition.id));
}
