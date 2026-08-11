import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { sumKnownValues } from "@/shared/reporting/metric-math";
import type { TransferApiRecord, TransferDashboardModel, TransferMetricKey } from "./types";

type TransferFarmCode = "arsh" | "nar" | "serd" | "megaf";

type TransferMetricDefinition = {
  key: TransferMetricKey;
  from: TransferFarmCode;
  to: TransferFarmCode;
  label: string;
  unit: string;
};

const TRANSFER_METRICS: TransferMetricDefinition[] = [
  {
    key: "arsh_to_megaf",
    from: "arsh",
    to: "megaf",
    label: "Перевод из Аршиновки на Мегаферму",
    unit: "гол",
  },
  {
    key: "nar_to_megaf",
    from: "nar",
    to: "megaf",
    label: "Перевод из Наровчата на Мегаферму",
    unit: "гол",
  },
  {
    key: "serd_to_megaf",
    from: "serd",
    to: "megaf",
    label: "Перевод из Сердобска на Мегаферму",
    unit: "гол",
  },
  {
    key: "arsh_to_serd",
    from: "arsh",
    to: "serd",
    label: "Перевод из Аршиновки в Сердобск",
    unit: "гол",
  },
  {
    key: "nar_to_serd",
    from: "nar",
    to: "serd",
    label: "Перевод из Наровчата в Сердобск",
    unit: "гол",
  },
  {
    key: "megaf_to_serd",
    from: "megaf",
    to: "serd",
    label: "Перевод из Мегафермы в Сердобск",
    unit: "гол",
  },
  {
    key: "nar_to_arsh",
    from: "nar",
    to: "arsh",
    label: "Перевод из Наровчата в Аршиновку",
    unit: "гол",
  },
  {
    key: "serd_to_arsh",
    from: "serd",
    to: "arsh",
    label: "Перевод из Сердобска в Аршиновку",
    unit: "гол",
  },
  {
    key: "megaf_to_arsh",
    from: "megaf",
    to: "arsh",
    label: "Перевод из Мегафермы в Аршиновку",
    unit: "гол",
  },
  {
    key: "arsh_to_nar",
    from: "arsh",
    to: "nar",
    label: "Перевод из Аршиновки в Наровчат",
    unit: "гол",
  },
  {
    key: "serd_to_nar",
    from: "serd",
    to: "nar",
    label: "Перевод из Сердобска в Наровчат",
    unit: "гол",
  },
  {
    key: "megaf_to_nar",
    from: "megaf",
    to: "nar",
    label: "Перевод из Мегафермы в Наровчат",
    unit: "гол",
  },
];

const TRANSFER_FARM_CODES: Record<DashboardFilters["farm"], TransferFarmCode> = {
  Аршиновка: "arsh",
  Сердобск: "serd",
  Наровчат: "nar",
  Мегаферма: "megaf",
};

function getFarmScopedTransferMetrics(farm: DashboardFilters["farm"]) {
  const farmCode = TRANSFER_FARM_CODES[farm];
  const outgoing = TRANSFER_METRICS.filter((definition) => definition.from === farmCode);
  const incoming = TRANSFER_METRICS.filter((definition) => definition.to === farmCode);

  return [...outgoing, ...incoming];
}

export function buildTransferDashboardModel(
  filters: DashboardFilters & { records: readonly TransferApiRecord[] },
): TransferDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const recordsByDate = new Map(
    filters.records.map((record) => [normalizeApiDate(record.date), record] as const),
  );
  const rows = getFarmScopedTransferMetrics(filters.farm).map((definition) => {
    const values = buildDateValueRecord(dateColumns, (dateColumn) => {
      const record = recordsByDate.get(dateColumn);

      return record ? record[definition.key] : null;
    });

    return {
      key: definition.key,
      label: definition.label,
      unit: definition.unit,
      level: 0 as const,
      values,
      periodTotal: sumKnownValues(dateColumns.map((dateColumn) => values[dateColumn])),
    };
  });
  const hasData = filters.records.length > 0;

  return {
    farm: filters.farm,
    dateColumns,
    hasData,
    emptyTitle: hasData
      ? null
      : `Нет данных по трансферу для МТК ${filters.farm} за выбранный период`,
    rows,
  };
}
