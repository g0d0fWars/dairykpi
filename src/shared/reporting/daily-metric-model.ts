import type { DashboardFilters, FarmName } from "@/shared/domain/dashboard-filters";
import { buildDateColumns } from "@/shared/lib/date-range";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { buildDateRecordMap } from "@/shared/reporting/time-series";

export type DailyMetricLevel = 0 | 1 | 2;
export type DailyMetricValue = number | null;

export type DailyMetricDefinition<
  TMetricKey extends string,
  TLevel extends DailyMetricLevel = DailyMetricLevel,
> = {
  key: TMetricKey;
  label: string;
  unit: string;
  level: TLevel;
};

export type DailyMetricTableRow<
  TMetricKey extends string,
  TLevel extends DailyMetricLevel = DailyMetricLevel,
> = DailyMetricDefinition<TMetricKey, TLevel> & {
  values: Record<string, DailyMetricValue>;
};

type BuildDailyMetricModelInput<
  TFarm extends FarmName,
  TRecord,
  TMetric extends DailyMetricDefinition<string, DailyMetricLevel>,
  TRowExtra extends object,
> = {
  filters: Omit<DashboardFilters, "farm"> & { farm: TFarm };
  records: readonly TRecord[];
  metrics: readonly TMetric[];
  getRecordDate: (record: TRecord) => string;
  getRecordFarm: (record: TRecord) => string;
  getMetricValue: (record: TRecord, metricKey: TMetric["key"], metric: TMetric) => DailyMetricValue;
  getRowExtra?: (metric: TMetric) => TRowExtra;
  createEmptyTitle?: (farm: TFarm) => string;
};

export function buildDailyMetricModel<
  TFarm extends FarmName,
  TRecord,
  TMetric extends DailyMetricDefinition<string, DailyMetricLevel>,
  TRowExtra extends object = Record<never, never>,
>({
  filters,
  records,
  metrics,
  getRecordDate,
  getRecordFarm,
  getMetricValue,
  getRowExtra,
  createEmptyTitle,
}: BuildDailyMetricModelInput<TFarm, TRecord, TMetric, TRowExtra>) {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = records.filter((record) => getRecordFarm(record) === filters.farm);
  const recordMap = buildDateRecordMap(farmRecords, getRecordDate);
  const rows = metrics.map((metric) => {
    const rowExtra = getRowExtra?.(metric) ?? ({} as TRowExtra);

    return {
      key: metric.key,
      label: metric.label,
      unit: metric.unit,
      level: metric.level,
      ...rowExtra,
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        const record = recordMap.get(dateColumn);
        return record ? getMetricValue(record, metric.key, metric) : null;
      }),
    };
  }) as Array<DailyMetricTableRow<TMetric["key"], TMetric["level"]> & TRowExtra>;
  const hasData = farmRecords.length > 0;

  return {
    farm: filters.farm,
    dateColumns,
    hasData,
    emptyTitle: hasData
      ? null
      : (createEmptyTitle?.(filters.farm) ??
        `Нет данных для МТК ${filters.farm} по выбранному периоду`),
    rows,
  };
}
