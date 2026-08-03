import type { QueryFunctionContext } from "@tanstack/react-query";

export const DASHBOARD_QUERY_STALE_TIME_MS = 5 * 60 * 1000;
export const DASHBOARD_QUERY_GC_TIME_MS = 30 * 60 * 1000;

export const DASHBOARD_QUERY_META = { scope: "dashboard-data" } as const;

export type DashboardQueryOptions<TData> = {
  queryKey: readonly unknown[];
  queryFn: (context: QueryFunctionContext) => Promise<TData>;
  staleTime: number;
  gcTime: number;
  meta: typeof DASHBOARD_QUERY_META;
  refetchOnReconnect: false;
  refetchOnMount: false;
};

export function createDashboardQueryOptions<TData>({
  queryKey,
  queryFn,
}: {
  queryKey: readonly unknown[];
  queryFn: (context: QueryFunctionContext) => Promise<TData>;
}) {
  return {
    queryKey,
    queryFn,
    staleTime: DASHBOARD_QUERY_STALE_TIME_MS,
    gcTime: DASHBOARD_QUERY_GC_TIME_MS,
    meta: DASHBOARD_QUERY_META,
    refetchOnReconnect: false as const,
    refetchOnMount: false as const,
  };
}
