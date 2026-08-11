import { format, parseISO, subDays } from "date-fns";
import type {
  DashboardFilters,
  FarmName,
  OperationalDashboardFilters,
  OperationalFarmName,
} from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import {
  buildDailyMetricModel,
  type DailyMetricDefinition,
} from "@/shared/reporting/daily-metric-model";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { sumKnownValues } from "@/shared/reporting/metric-math";
import { calculatePositivePeriodAverage } from "@/shared/reporting/period-summary";
import { buildDateRecordMap } from "@/shared/reporting/time-series";
import type {
  CowSaleSummaryApiRecord,
  CullingApiRecord,
  CullingDashboardModel,
  CullingMetricKey,
  CullingRowVariant,
} from "./types";
import { getMegafarmCullingMetricValue, MEGAFARM_CULLING_METRICS } from "./megafarm-profile";

export const BULLS_FOR_SALE_BALANCE_START_DATE = "2026-06-01";

const CULLING_METRICS: Array<
  DailyMetricDefinition<CullingMetricKey, 0 | 1 | 2> & {
    variant: CullingRowVariant;
  }
> = [
  { key: "dead_total", label: "Падеж", unit: "гол", level: 0, variant: "section" },
  { key: "dead_heifers", label: "Телки", unit: "гол", level: 1, variant: "default" },
  { key: "dead_bulls", label: "Бычки", unit: "гол", level: 1, variant: "default" },
  { key: "culled_total", label: "Реализация КРС", unit: "гол", level: 0, variant: "section" },
  {
    key: "culled_fresh_cows",
    label: "Новотел",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_cows",
    label: "Продуктивные",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_no_bred",
    label: "NO BRED",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_pregnant_heifer",
    label: "Нетели",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_heifers",
    label: "Телки (до 18мес)",
    unit: "гол",
    level: 1,
    variant: "emphasis",
  },
  {
    key: "culled_heifers_0_2",
    label: "в т.ч. телки 0-2",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_2_6",
    label: "в т.ч. телки 2-6",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_6_12",
    label: "в т.ч. телки 6-12",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_12_18",
    label: "в т.ч. телки 12-18",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  { key: "culled_bulls", label: "Бычки (до 12мес)", unit: "гол", level: 1, variant: "default" },
];

const BULLS_FOR_SALE_BALANCE_METRIC: DailyMetricDefinition<"bulls_for_sale_balance", 0> & {
  variant: CullingRowVariant;
} = {
  key: "bulls_for_sale_balance",
  label: "Остаток бычков к реализации",
  unit: "гол",
  level: 0,
  variant: "highlight",
};

function getNumber(value: number | null | undefined) {
  return value ?? 0;
}

function getPreviousDateColumn(dateColumn: string) {
  return format(subDays(parseISO(dateColumn), 1), "yyyy-MM-dd");
}

function getCalculationDateFrom(dateFrom: string) {
  return dateFrom <= BULLS_FOR_SALE_BALANCE_START_DATE
    ? dateFrom
    : BULLS_FOR_SALE_BALANCE_START_DATE;
}

export function getCullingDataDateFrom(dateFrom: string) {
  return getCalculationDateFrom(dateFrom);
}

function isDateInRange(date: string, dateFrom: string, dateTo: string) {
  const normalizedDate = normalizeApiDate(date);

  return normalizedDate >= dateFrom && normalizedDate <= dateTo;
}

function getMetricValue(record: CullingApiRecord, metricKey: CullingMetricKey) {
  switch (metricKey) {
    case "dead_total":
      return (
        getNumber(record.dead_cows) +
        getNumber(record.dead_fresh_cows) +
        getNumber(record.dead_no_bred) +
        getNumber(record.dead_pregnant_heifer) +
        getNumber(record.dead_heifers) +
        getNumber(record.dead_bulls)
      );
    case "culled_total":
      return (
        getNumber(record.culled_cows) +
        getNumber(record.culled_fresh_cows) +
        getNumber(record.culled_no_bred)
      );
    case "culled_heifers_0_2":
    case "culled_heifers_2_6":
    case "culled_heifers_6_12":
    case "culled_heifers_12_18":
      return record[metricKey] ?? null;
    case "planned_cows":
    case "unplanned_cows":
    case "cow_sales_one_c_total":
      return null;
    case "bulls_for_sale_balance":
      return record.bulls_for_sale_balance ?? null;
    default:
      return record[metricKey];
  }
}

function buildBullsForSaleBalanceEditableValueMetadata({
  dateColumns,
  cullingRecordMap,
}: {
  dateColumns: readonly string[];
  cullingRecordMap: ReadonlyMap<string, CullingApiRecord>;
}) {
  return Object.fromEntries(
    dateColumns.map((dateColumn) => [
      dateColumn,
      {
        id: cullingRecordMap.get(dateColumn)?.id ?? null,
      },
    ]),
  );
}

function buildBullsForSaleBalanceRollingValueDependencies({
  dateColumns,
  cullingRecordMap,
  reproductionRecordMap,
}: {
  dateColumns: readonly string[];
  cullingRecordMap: ReadonlyMap<string, CullingApiRecord>;
  reproductionRecordMap: ReadonlyMap<string, ReproductionApiRecord>;
}) {
  return Object.fromEntries(
    dateColumns.map((dateColumn) => {
      const cullingRecord = cullingRecordMap.get(dateColumn);
      const reproductionRecord = reproductionRecordMap.get(dateColumn);

      return [
        dateColumn,
        {
          previousColumnId: getPreviousDateColumn(dateColumn),
          addend:
            getNumber(reproductionRecord?.bulls_from_cows) +
            getNumber(reproductionRecord?.bulls_from_heifers),
          subtrahend: getNumber(cullingRecord?.culled_bulls),
        },
      ];
    }),
  );
}

function buildBullsForSaleBalanceRow({
  filters,
  records,
  reproductionRecords,
  dateColumns,
}: {
  filters: OperationalDashboardFilters;
  records: readonly CullingApiRecord[];
  reproductionRecords: readonly ReproductionApiRecord[];
  dateColumns: readonly string[];
}): CullingDashboardModel["rows"][number] {
  const calculationDateColumns = buildDateColumns(
    getCalculationDateFrom(filters.dateFrom),
    filters.dateTo,
  );
  const displayedDates = new Set(dateColumns);
  const cullingRecordMap = buildDateRecordMap(
    records.filter((record) => record.farm === filters.farm),
    (record) => record.date,
  );
  const reproductionRecordMap = buildDateRecordMap(
    reproductionRecords.filter((record) => record.farm === filters.farm),
    (record) => record.date,
  );
  const values = buildDateValueRecord(dateColumns, () => null as number | null);
  let runningBalance: number | null = null;

  for (const dateColumn of calculationDateColumns) {
    const cullingRecord = cullingRecordMap.get(dateColumn);
    const reproductionRecord = reproductionRecordMap.get(dateColumn);
    const manualBalance = cullingRecord?.bulls_for_sale_balance ?? null;

    if (manualBalance != null) {
      runningBalance = manualBalance;
    } else if (runningBalance != null) {
      runningBalance =
        runningBalance +
        getNumber(reproductionRecord?.bulls_from_cows) +
        getNumber(reproductionRecord?.bulls_from_heifers) -
        getNumber(cullingRecord?.culled_bulls);
    }

    if (displayedDates.has(dateColumn)) {
      values[dateColumn] = runningBalance;
    }
  }

  return {
    ...BULLS_FOR_SALE_BALANCE_METRIC,
    editableValueMetadata: buildBullsForSaleBalanceEditableValueMetadata({
      dateColumns,
      cullingRecordMap,
    }),
    rollingValueDependencies: buildBullsForSaleBalanceRollingValueDependencies({
      dateColumns,
      cullingRecordMap,
      reproductionRecordMap,
    }),
    values,
  };
}

const COW_SALE_METRICS = [
  {
    key: "planned_cows",
    label: "Коровы (плановые: вес ≥ 600 кг/гол и цена ≥ 152 руб./кг)",
  },
  {
    key: "unplanned_cows",
    label: "Коровы (внеплановые: вес < 600 кг/гол или цена < 152 руб./кг)",
  },
] as const;

function buildCowSaleRows({
  farm,
  records,
  dateColumns,
}: {
  farm: string;
  records: readonly CowSaleSummaryApiRecord[];
  dateColumns: readonly string[];
}): CullingDashboardModel["rows"] {
  const recordMap = buildDateRecordMap(
    records.filter((record) => record.farm === farm),
    (record) => record.date,
  );

  return [
    {
      key: "cow_sales_one_c_total" as const,
      label: "Реализация КРС 1С",
      unit: "гол",
      level: 0 as const,
      variant: "section" as const,
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        const record = recordMap.get(dateColumn);
        return record == null ? null : record.planned_cows + record.unplanned_cows;
      }),
    },
    ...COW_SALE_METRICS.map((metric) => ({
      ...metric,
      unit: "гол",
      level: 1 as const,
      variant: "default" as const,
      values: buildDateValueRecord(dateColumns, (dateColumn) => {
        const record = recordMap.get(dateColumn);
        return record?.[metric.key] ?? null;
      }),
    })),
  ];
}

function addPeriodTotals(model: CullingDashboardModel): CullingDashboardModel {
  return {
    ...model,
    rows: model.rows.map((row) => {
      const periodValues = model.dateColumns.map((dateColumn) => row.values[dateColumn]);

      return {
        ...row,
        periodTotal:
          row.key === "bulls_for_sale_balance"
            ? calculatePositivePeriodAverage(periodValues, true)
            : sumKnownValues(periodValues),
      };
    }),
  };
}

export function buildCullingDashboardModel(
  filters: DashboardFilters & {
    records: readonly CullingApiRecord[];
    reproductionRecords: readonly ReproductionApiRecord[];
    cowSaleRecords: readonly CowSaleSummaryApiRecord[];
  },
): CullingDashboardModel {
  if (filters.farm === "Мегаферма") {
    const displayRecords = filters.records.filter((record) =>
      isDateInRange(record.date, filters.dateFrom, filters.dateTo),
    );

    return addPeriodTotals(
      buildDailyMetricModel<
        FarmName,
        CullingApiRecord,
        (typeof MEGAFARM_CULLING_METRICS)[number],
        { variant: CullingRowVariant }
      >({
        filters,
        records: displayRecords,
        metrics: MEGAFARM_CULLING_METRICS,
        getRecordDate: (record) => record.date,
        getRecordFarm: (record) => record.farm,
        getMetricValue: getMegafarmCullingMetricValue,
        getRowExtra: (metric) => ({
          variant: metric.variant,
        }),
      }),
    );
  }

  const operationalFilters: OperationalDashboardFilters = {
    farm: filters.farm,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  };
  const displayRecords = filters.records.filter((record) =>
    isDateInRange(record.date, filters.dateFrom, filters.dateTo),
  );
  const model = buildDailyMetricModel<
    OperationalFarmName,
    CullingApiRecord,
    (typeof CULLING_METRICS)[number],
    { variant: CullingRowVariant }
  >({
    filters: operationalFilters,
    records: displayRecords,
    metrics: CULLING_METRICS,
    getRecordDate: (record) => record.date,
    getRecordFarm: (record) => record.farm,
    getMetricValue,
    getRowExtra: (metric) => ({
      variant: metric.variant,
    }),
  });

  const cowSaleRows = buildCowSaleRows({
    farm: filters.farm,
    records: filters.cowSaleRecords,
    dateColumns: model.dateColumns,
  });
  const cowSaleInsertIndex =
    model.rows.findIndex((row) => row.key === "culled_pregnant_heifer") + 1;

  return addPeriodTotals({
    ...model,
    hasData:
      model.hasData ||
      cowSaleRows.some((row) => Object.values(row.values).some((value) => value != null)),
    rows: [
      ...model.rows.slice(0, cowSaleInsertIndex),
      ...cowSaleRows,
      ...model.rows.slice(cowSaleInsertIndex),
      buildBullsForSaleBalanceRow({
        filters: operationalFilters,
        records: filters.records,
        reproductionRecords: filters.reproductionRecords,
        dateColumns: model.dateColumns,
      }),
    ],
  });
}
