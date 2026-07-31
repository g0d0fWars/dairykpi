import type { QueryFunctionContext } from "@tanstack/react-query";

export const DASHBOARD_QUERY_STALE_TIME_MS = 5 * 60 * 1000;
export const DASHBOARD_QUERY_GC_TIME_MS = 30 * 60 * 1000;
export const DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS = 60 * 1000;

export type DashboardQueryOptions<TData> = {
  queryKey: readonly unknown[];
  queryFn: (context: QueryFunctionContext) => Promise<TData>;
  staleTime: number;
  gcTime: number;
  refetchInterval?: number;
  refetchIntervalInBackground?: boolean;
};

export function createDashboardQueryOptions<TData>({
  queryKey,
  queryFn,
  refetchInterval,
  refetchIntervalInBackground,
}: {
  queryKey: readonly unknown[];
  queryFn: (context: QueryFunctionContext) => Promise<TData>;
  refetchInterval?: number;
  refetchIntervalInBackground?: boolean;
}) {
  return {
    queryKey,
    queryFn,
    staleTime: DASHBOARD_QUERY_STALE_TIME_MS,
    gcTime: DASHBOARD_QUERY_GC_TIME_MS,
    ...(refetchInterval == null ? {} : { refetchInterval }),
    ...(refetchIntervalInBackground == null ? {} : { refetchIntervalInBackground }),
  };
}
