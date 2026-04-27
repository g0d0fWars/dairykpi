import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { formatDisplayDate } from "@/features/dashboard-filters/date-input";

export type FilterBarSummaryProps = {
  filters: DashboardFilters;
};

export function FilterBarSummary({ filters }: FilterBarSummaryProps) {
  return (
    <p className="sr-only" aria-live="polite">
      Фильтры: {filters.farm}, период {formatDisplayDate(filters.dateFrom)} -{" "}
      {formatDisplayDate(filters.dateTo)}
    </p>
  );
}
