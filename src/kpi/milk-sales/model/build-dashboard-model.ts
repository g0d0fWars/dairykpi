import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import type {
  MilkSalesApiRecord,
  MilkSalesDashboardModel,
  MilkSalesTableRow,
} from "./types";

const QUALITY_METRICS: Array<{
  key: keyof Pick<
    MilkSalesApiRecord,
    "avg_fat" | "avg_prot" | "avg_somatic" | "avg_bact_obs"
  >;
  label: string;
  unit: string;
}> = [
  { key: "avg_fat", label: "жир", unit: "%" },
  { key: "avg_prot", label: "белок", unit: "%" },
  { key: "avg_somatic", label: "соматические клетки", unit: "тыс/мл" },
  { key: "avg_bact_obs", label: "бак. обсемененность", unit: "балл" },
];

function sumValues(values: Array<number | null | undefined>) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function getDateRecords(
  records: readonly MilkSalesApiRecord[],
  dateColumn: string,
) {
  return records.filter(
    (record) => normalizeApiDate(record.date_only) === dateColumn,
  );
}

export function buildMilkSalesDashboardModel(
  filters: DashboardFilters & { records: readonly MilkSalesApiRecord[] },
): MilkSalesDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter(
    (record) => record.farm_name === filters.farm,
  );
  const recordsByDateAndSort = new Map(
    farmRecords.map((record) => [
      `${normalizeApiDate(record.date_only)}|${record.sort_group}`,
      record,
    ]),
  );
  const sortGroups = Array.from(
    new Set(farmRecords.map((record) => record.sort_group)),
  ).sort((left, right) => left.localeCompare(right, "ru"));

  const rows: MilkSalesTableRow[] = [
    {
      key: "total-weight",
      label: "Реализовано всего",
      unit: "кг",
      level: 0,
      variant: "section",
      values: Object.fromEntries(
        dateColumns.map((dateColumn) => {
          const dateRecords = getDateRecords(farmRecords, dateColumn);

          return [
            dateColumn,
            dateRecords.length > 0
              ? sumValues(dateRecords.map((record) => record.total_weight))
              : null,
          ];
        }),
      ) as Record<string, number | null>,
    },
  ];

  sortGroups.forEach((sortGroup, index) => {
    rows.push({
      key: `sort-${index}-weight`,
      label: sortGroup,
      unit: "кг",
      level: 0,
      variant: "section",
      values: Object.fromEntries(
        dateColumns.map((dateColumn) => {
          const record = recordsByDateAndSort.get(`${dateColumn}|${sortGroup}`);

          return [dateColumn, record?.total_weight ?? null];
        }),
      ) as Record<string, number | null>,
    });

    QUALITY_METRICS.forEach((metric) => {
      rows.push({
        key: `sort-${index}-${metric.key}`,
        label: metric.label,
        unit: metric.unit,
        level: 1,
        variant: "default",
        values: Object.fromEntries(
          dateColumns.map((dateColumn) => {
            const record = recordsByDateAndSort.get(`${dateColumn}|${sortGroup}`);

            return [dateColumn, record?.[metric.key] ?? null];
          }),
        ) as Record<string, number | null>,
      });
    });
  });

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
