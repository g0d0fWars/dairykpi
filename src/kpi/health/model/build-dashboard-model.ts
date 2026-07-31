import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { buildDailyMetricModel } from "@/shared/reporting/daily-metric-model";
import { getHealthMetricsForFarm } from "./metric-definitions";
import type { HealthApiRecord, HealthDashboardModel, HealthMetricKey } from "./types";

function getMetricValue(record: HealthApiRecord, metricKey: HealthMetricKey) {
  if (metricKey === "another") {
    return record.another == null ? null : record.another + (record.metrit ?? 0);
  }

  return record[metricKey];
}

export function buildHealthDashboardModel(
  filters: DashboardFilters & { records: readonly HealthApiRecord[] },
): HealthDashboardModel {
  return buildDailyMetricModel({
    filters,
    records: filters.records,
    metrics: getHealthMetricsForFarm(filters.farm),
    getRecordDate: (record) => record.date,
    getRecordFarm: (record) => record.farm,
    getMetricValue,
  });
}
