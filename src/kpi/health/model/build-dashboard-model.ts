import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import type {
  HealthApiRecord,
  HealthDashboardModel,
  HealthMetricKey,
  HealthTableRow,
  HealthTrendSeries,
} from "./types";

const HEALTH_METRICS: Array<{
  key: HealthMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
}> = [
  { key: "cows_in_hospital", label: "Всего коров в лечебнице", unit: "гол", level: 0 },
  { key: "lame_cows", label: "Количество хромых коров", unit: "гол", level: 0 },
  { key: "mast_cows", label: "Количество маститных коров, вкл.:", unit: "гол", level: 0 },
  { key: "mast_therapy", label: "в т.ч. маститных на лечении", unit: "гол", level: 1 },
  {
    key: "mast_withdrawal",
    label: "в т.ч. маститных на выводе антибиотиков",
    unit: "гол",
    level: 1,
  },
  { key: "mast_new_cases", label: "в т.ч. мастит новые случаи", unit: "гол", level: 1 },
  { key: "metritis", label: "Метрит", unit: "гол", level: 0 },
  { key: "another", label: "Другое", unit: "гол", level: 0 },
  { key: "hospital_remove", label: "Выведено из лечебницы", unit: "гол", level: 0 },
  {
    key: "good_cows_withdrawal",
    label: "Здоровые, ждущие вывода антибиотиков",
    unit: "гол",
    level: 0,
  },
];

function getMetricValue(record: HealthApiRecord, metricKey: HealthMetricKey) {
  if (metricKey === "metritis") {
    return null;
  }

  return record[metricKey];
}

export function buildHealthDashboardModel(
  filters: DashboardFilters & { records: readonly HealthApiRecord[] },
): HealthDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter((record) => record.farm === filters.farm);
  const recordMap = new Map(
    farmRecords.map((record) => [normalizeApiDate(record.date), record]),
  );

  const rows: HealthTableRow[] = HEALTH_METRICS.map((metric) => ({
    key: metric.key,
    label: metric.label,
    unit: metric.unit,
    level: metric.level,
    values: Object.fromEntries(
      dateColumns.map((dateColumn) => {
        const record = recordMap.get(dateColumn);
        return [dateColumn, record ? getMetricValue(record, metric.key) : null];
      }),
    ),
  }));

  return {
    farm: filters.farm,
    dateColumns,
    hasData: farmRecords.length > 0,
    emptyTitle:
      farmRecords.length > 0
        ? null
        : `Нет данных для МТК ${filters.farm} по выбранному периоду`,
    rows,
  };
}

export function buildHealthTrendSeries(
  model: HealthDashboardModel,
): HealthTrendSeries[] {
  return model.rows.map((row) => ({
    id: row.key,
    name: row.label,
    data: model.dateColumns.map((dateColumn) => row.values[dateColumn] ?? null),
  }));
}
