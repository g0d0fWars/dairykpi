import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { buildDailyMetricModel } from "@/shared/reporting/daily-metric-model";
import { sumKnownValues } from "@/shared/reporting/metric-math";
import { calculatePositivePeriodAverage } from "@/shared/reporting/period-summary";
import { getReproductionMetricsForFarm } from "./metric-definitions";
import type {
  ReproductionApiRecord,
  ReproductionDashboardModel,
  ReproductionMetricKey,
} from "./types";

function sumMetricValues(...values: Array<number | null | undefined>) {
  const hasKnownValue = values.some((value) => value != null);

  if (!hasKnownValue) {
    return null;
  }

  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function getMetricValue(record: ReproductionApiRecord, metricKey: ReproductionMetricKey) {
  if (record.farm === "Аршиновка" && metricKey === "preg_rate_heifers") {
    return null;
  }

  switch (metricKey) {
    case "preg_rate_cows":
      return record.preg_rate_cows;
    case "preg_rate_heifers":
      return record.preg_rate_heifers;
    case "conception_total":
      return sumMetricValues(record.conception_heifers, record.conception_cows);
    case "conception_heifers":
      return record.conception_heifers;
    case "conception_cows":
      return record.conception_cows;
    case "reproduction_total":
      return sumMetricValues(record.reproduction_heifers, record.reproduction_cows);
    case "reproduction_heifers":
      return record.reproduction_heifers;
    case "reproduction_cows":
      return record.reproduction_cows;
    case "offspring_total":
      return sumMetricValues(
        record.cows_from_heifers,
        record.cows_from_cows,
        record.bulls_from_heifers,
        record.bulls_from_cows,
      );
    case "offspring_heifers_total":
      return sumMetricValues(record.cows_from_heifers, record.cows_from_cows);
    case "offspring_bulls_total":
      return sumMetricValues(record.bulls_from_heifers, record.bulls_from_cows);
    case "offspring_from_heifers_total":
      return sumMetricValues(record.cows_from_heifers, record.bulls_from_heifers);
    case "offspring_from_heifers_heifers":
      return record.cows_from_heifers;
    case "offspring_from_heifers_bulls":
      return record.bulls_from_heifers;
    case "offspring_from_cows_total":
      return sumMetricValues(record.cows_from_cows, record.bulls_from_cows);
    case "offspring_from_cows_heifers":
      return record.cows_from_cows;
    case "offspring_from_cows_bulls":
      return record.bulls_from_cows;
    case "stillbirth_total":
      return sumMetricValues(record.dead_heifers, record.dead_bulls);
    case "stillbirth_heifers":
      return record.dead_heifers;
    case "stillbirth_bulls":
      return record.dead_bulls;
    case "abort":
      return record.abort;
  }
}

export function buildReproductionDashboardModel(
  filters: DashboardFilters & { records: readonly ReproductionApiRecord[] },
): ReproductionDashboardModel {
  const model = buildDailyMetricModel({
    filters,
    records: filters.records,
    metrics: getReproductionMetricsForFarm(filters.farm),
    getRecordDate: (record) => record.date,
    getRecordFarm: (record) => record.farm,
    getMetricValue: (record, metricKey) => getMetricValue(record, metricKey) ?? null,
  });

  return {
    ...model,
    rows: model.rows.map((row) => ({
      ...row,
      periodTotal:
        row.unit === "%"
          ? calculatePositivePeriodAverage(
              model.dateColumns.map((dateColumn) => row.values[dateColumn]),
              false,
            )
          : sumKnownValues(model.dateColumns.map((dateColumn) => row.values[dateColumn])),
    })),
  };
}
