import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  DASHBOARD_QUERY_META,
  type DashboardQueryOptions,
} from "@/shared/api/dashboard-query-options";
import {
  getDueDashboardRefreshSlot,
  getLatestDashboardRefreshSlot,
  getNextDashboardRefreshSlot,
} from "@/shared/api/dashboard-refresh-schedule";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleCardDefinition } from "@/widgets/dashboard-module-stack/module-card-definition";

type ScheduledDashboardModule = Pick<DashboardDataModuleCardDefinition, "createQuery">;

export function useDashboardScheduledRefresh({
  modules,
  filters,
}: {
  modules: readonly ScheduledDashboardModule[];
  filters: DashboardFilters;
}) {
  const queryClient = useQueryClient();
  const farm = filters.farm;
  const dateFrom = filters.dateFrom;
  const dateTo = filters.dateTo;

  useEffect(() => {
    const scheduledFilters: DashboardFilters = { farm, dateFrom, dateTo };
    let isDisposed = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastHandledSlotMs = getLatestDashboardRefreshSlot(Date.now());

    const clearScheduledTimeout = () => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    const refreshDashboard = async () => {
      await queryClient.invalidateQueries({
        predicate: (query) => query.meta?.scope === DASHBOARD_QUERY_META.scope,
        refetchType: "none",
      });

      if (isDisposed) {
        return;
      }

      await Promise.allSettled(
        modules.map((definition) =>
          queryClient.fetchQuery(
            definition.createQuery(scheduledFilters) as DashboardQueryOptions<unknown>,
          ),
        ),
      );
    };

    const armNextRefresh = () => {
      if (isDisposed) {
        return;
      }

      clearScheduledTimeout();
      const nowMs = Date.now();
      const nextSlotMs = getNextDashboardRefreshSlot(nowMs);

      timeoutId = setTimeout(runDueRefresh, Math.max(0, nextSlotMs - nowMs));
    };

    const runDueRefresh = () => {
      const dueSlotMs = getDueDashboardRefreshSlot(lastHandledSlotMs, Date.now());

      if (dueSlotMs == null) {
        armNextRefresh();
        return;
      }

      lastHandledSlotMs = dueSlotMs;
      clearScheduledTimeout();
      void refreshDashboard().finally(armNextRefresh);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        runDueRefresh();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    armNextRefresh();

    return () => {
      isDisposed = true;
      clearScheduledTimeout();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [dateFrom, dateTo, farm, modules, queryClient]);
}
