import type { ApiItemGuard } from "@/shared/api/api-list-response";
import { unwrapApiList } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import { fetchJson } from "@/shared/api/fetch-json";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";

export type FetchApiListOptions<T> = {
  path: string;
  filters: DashboardFilters;
  isItem: ApiItemGuard<T>;
  context: string;
  init?: RequestInit;
};

export async function fetchApiList<T>({
  path,
  filters,
  isItem,
  context,
  init,
}: FetchApiListOptions<T>): Promise<T[]> {
  const response = await fetchJson(buildDashboardApiUrl(path, filters), init);

  return unwrapApiList(response, isItem, context);
}
