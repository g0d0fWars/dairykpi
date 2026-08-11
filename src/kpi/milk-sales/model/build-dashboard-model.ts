import type { MilkYieldOneCApiRecord } from "@/kpi/milk-yield-one-c/model/types";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { sumKnownValues } from "@/shared/reporting/metric-math";
import { calculatePositivePeriodAverage } from "@/shared/reporting/period-summary";
import type { MilkForCalvesOneCApiRecord } from "@/kpi/milk-yield/model/types";
import type { MilkBalanceApiRecord } from "../api/fetch-milk-balance-records";
import { buildMilkBalanceRow, isPremiumSortGroup } from "./build-milk-balance-row";
import type { MilkSalesApiRecord, MilkSalesDashboardModel, MilkSalesTableRow } from "./types";

const SUMMARY_METRICS: Array<{
  key: string;
  field: keyof Pick<MilkSalesApiRecord, "avg_somatic" | "avg_bact_obs" | "avg_fat" | "avg_prot">;
  label: string;
  unit: string;
}> = [
  {
    key: "avg-somatic",
    field: "avg_somatic",
    label: "Число соматических клеток ВС",
    unit: "тыс",
  },
  {
    key: "avg-bact-obs",
    field: "avg_bact_obs",
    label: "Бакобсемененность ВС",
    unit: "тыс",
  },
  { key: "avg-fat", field: "avg_fat", label: "Жирность ВС", unit: "%" },
  { key: "avg-prot", field: "avg_prot", label: "Белок ВС", unit: "%" },
];

const SORT_GROUP_ORDER = ["1 сорт", "2 сорт", "Несортовое"];

function sumValues(values: Array<number | null | undefined>) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function buildRecordsByDate(records: readonly MilkSalesApiRecord[]) {
  const recordsByDate = new Map<string, MilkSalesApiRecord[]>();

  for (const record of records) {
    const dateKey = normalizeApiDate(record.date_only);
    const dateRecords = recordsByDate.get(dateKey) ?? [];
    dateRecords.push(record);
    recordsByDate.set(dateKey, dateRecords);
  }

  return recordsByDate;
}

function buildWeightByDateAndSort(records: readonly MilkSalesApiRecord[]) {
  const weightByDateAndSort = new Map<string, number>();

  for (const record of records) {
    if (record.total_weight == null) {
      continue;
    }

    const key = `${normalizeApiDate(record.date_only)}|${record.sort_group}`;
    weightByDateAndSort.set(key, (weightByDateAndSort.get(key) ?? 0) + record.total_weight);
  }

  return weightByDateAndSort;
}

function isRecordInDateRange(recordDate: string, dateFrom: string, dateTo: string) {
  const dateColumn = normalizeApiDate(recordDate);

  return dateColumn >= dateFrom && dateColumn <= dateTo;
}

function getDateRecords(
  recordsByDate: ReadonlyMap<string, readonly MilkSalesApiRecord[]>,
  dateColumn: string,
) {
  return recordsByDate.get(dateColumn) ?? [];
}

function getPremiumMetricValue(
  records: readonly MilkSalesApiRecord[],
  field: (typeof SUMMARY_METRICS)[number]["field"],
) {
  const premiumRecord = records.find((record) => isPremiumSortGroup(record.sort_group));

  return premiumRecord?.[field] ?? null;
}

function getSortGroupRank(sortGroup: string) {
  const index = SORT_GROUP_ORDER.findIndex(
    (knownSortGroup) => knownSortGroup.toLowerCase() === sortGroup.toLowerCase(),
  );

  return index === -1 ? Number.POSITIVE_INFINITY : index;
}

function getSortGroupLabel(sortGroup: string) {
  const normalized = sortGroup.trim().toLowerCase();

  if (normalized === "молоко 1 сорта") {
    return "1 сорт";
  }

  if (normalized === "молоко 2 сорта") {
    return "2 сорт";
  }

  if (normalized === "молоко несортовое" || normalized === "несортовое молоко") {
    return "Несортовое";
  }

  return sortGroup;
}

function isUnsortedMilk(sortGroup: string) {
  return getSortGroupLabel(sortGroup) === "Несортовое";
}

function isPeriodSumRow(row: MilkSalesTableRow) {
  return row.key === "total-weight" || row.key === "premium-weight" || row.key.startsWith("sort-");
}

function slugifySortGroup(sortGroup: string) {
  const translit: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "c",
    ч: "ch",
    ш: "sh",
    щ: "shch",
    ы: "y",
    э: "e",
    ю: "yu",
    я: "ya",
  };

  return sortGroup
    .toLowerCase()
    .split("")
    .map((char) => translit[char] ?? char)
    .join("")
    .replace(/[ъь]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildMilkSalesDashboardModel(
  filters: OperationalDashboardFilters & {
    sourceDateFrom: string;
    salesRecords: readonly MilkSalesApiRecord[];
    milkYieldOneCRecords: readonly MilkYieldOneCApiRecord[];
    milkForCalvesRecords: readonly MilkForCalvesOneCApiRecord[];
    reproductionRecords: readonly ReproductionApiRecord[];
    milkBalanceRecords: readonly MilkBalanceApiRecord[];
  },
): MilkSalesDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const calculationFarmRecords = filters.salesRecords.filter(
    (record) => record.farm_name === filters.farm,
  );
  const visibleFarmRecords = calculationFarmRecords.filter((record) =>
    isRecordInDateRange(record.date_only, filters.dateFrom, filters.dateTo),
  );
  const farmMilkYieldOneCRecords = filters.milkYieldOneCRecords.filter(
    (record) => record.farm_name === filters.farm,
  );
  const visibleFarmMilkYieldOneCRecords = farmMilkYieldOneCRecords.filter((record) =>
    isRecordInDateRange(record.date_only, filters.dateFrom, filters.dateTo),
  );
  const farmMilkForCalvesRecords = filters.milkForCalvesRecords.filter(
    (record) => record.farm_name === filters.farm,
  );
  const farmReproductionRecords = filters.reproductionRecords.filter(
    (record) => record.farm === filters.farm,
  );
  const farmMilkBalanceRecords = filters.milkBalanceRecords.filter(
    (record) => record.farm === filters.farm,
  );
  const calculationRecordsByDate = buildRecordsByDate(calculationFarmRecords);
  const visibleRecordsByDate = buildRecordsByDate(visibleFarmRecords);
  const weightByDateAndSort = buildWeightByDateAndSort(visibleFarmRecords);
  const sortGroups = Array.from(
    new Set(
      visibleFarmRecords
        .map((record) => record.sort_group)
        .filter((sortGroup) => !isPremiumSortGroup(sortGroup) && !isUnsortedMilk(sortGroup)),
    ),
  ).sort((left, right) => {
    const leftLabel = getSortGroupLabel(left);
    const rightLabel = getSortGroupLabel(right);
    const rankDelta = getSortGroupRank(leftLabel) - getSortGroupRank(rightLabel);

    return rankDelta === 0 ? leftLabel.localeCompare(rightLabel, "ru") : rankDelta;
  });

  const milkBalanceRow = buildMilkBalanceRow({
    calculationDateFrom: filters.sourceDateFrom,
    dateColumns,
    milkForCalvesRecords: farmMilkForCalvesRecords,
    milkYieldOneCRecords: farmMilkYieldOneCRecords,
    milkBalanceRecords: farmMilkBalanceRecords,
    recordsByDate: calculationRecordsByDate,
    reproductionRecords: farmReproductionRecords,
  });
  const hasVisibleMilkBalanceData = dateColumns.some(
    (dateColumn) => milkBalanceRow.values[dateColumn] != null,
  );
  const rows: MilkSalesTableRow[] = [
    milkBalanceRow,
    ...SUMMARY_METRICS.map((metric) => ({
      key: metric.key,
      label: metric.label,
      unit: metric.unit,
      level: 0 as const,
      variant: "default" as const,
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        return getPremiumMetricValue(
          getDateRecords(visibleRecordsByDate, dateColumn),
          metric.field,
        );
      }),
    })),
  ];

  rows.push(
    {
      key: "total-weight",
      label: "Реализовано молока в зачетном весе",
      unit: "кг",
      level: 0,
      variant: "section",
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        const dateRecords = getDateRecords(visibleRecordsByDate, dateColumn);

        return dateRecords.length > 0
          ? sumValues(dateRecords.map((record) => record.total_weight))
          : null;
      }),
    },
    {
      key: "premium-weight",
      label: "в т.ч. высший сорт",
      unit: "кг",
      level: 1,
      variant: "default",
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        const dateRecords = getDateRecords(visibleRecordsByDate, dateColumn).filter((record) =>
          isPremiumSortGroup(record.sort_group),
        );

        return dateRecords.length > 0
          ? sumValues(dateRecords.map((record) => record.total_weight))
          : null;
      }),
    },
  );

  sortGroups.forEach((sortGroup) => {
    const label = getSortGroupLabel(sortGroup);

    rows.push({
      key: `sort-${slugifySortGroup(label)}-weight`,
      label,
      unit: "кг",
      level: 1,
      variant: "default",
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        return weightByDateAndSort.get(`${dateColumn}|${sortGroup}`) ?? null;
      }),
    });
  });

  const hasData =
    visibleFarmRecords.length > 0 ||
    visibleFarmMilkYieldOneCRecords.length > 0 ||
    hasVisibleMilkBalanceData;

  return {
    farm: filters.farm,
    dateColumns,
    hasData,
    emptyTitle: hasData ? null : `Нет данных для МТК ${filters.farm} по выбранному периоду`,
    rows: rows.map((row) => {
      const periodValues = dateColumns.map((dateColumn) => row.values[dateColumn]);

      return {
        ...row,
        periodTotal: isPeriodSumRow(row)
          ? sumKnownValues(periodValues)
          : calculatePositivePeriodAverage(periodValues, false),
      };
    }),
  };
}
