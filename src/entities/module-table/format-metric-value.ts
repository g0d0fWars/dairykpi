import type {
  ReportTableValue,
  ReportTableValueCalculationKind,
} from "@/shared/reporting/table-config";

const groupedNumberFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 20,
});

const numericValuePattern = /^[-+]?(?:\d+|\d{1,3}(?:[ \u00A0\u202F]\d{3})+)(?:[.,]\d+)?$/;
const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export type MetricCellTooltipContext = {
  date?: string;
  dateFrom?: string;
  dateTo?: string;
};

function formatGroupedNumber(value: number) {
  return value === 0 ? "" : groupedNumberFormatter.format(value);
}

export function formatMetricValue(value: ReportTableValue | undefined) {
  if (value == null) {
    return "\u2014";
  }

  if (typeof value === "number") {
    return formatGroupedNumber(value);
  }

  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return value;
  }

  if (!numericValuePattern.test(normalizedValue)) {
    return value;
  }

  const parsedValue = Number(normalizedValue.replace(/[ \u00A0\u202F]/g, "").replace(",", "."));

  return Number.isFinite(parsedValue) ? formatGroupedNumber(parsedValue) : value;
}

const CALCULATION_DECORATIONS: Record<
  ReportTableValueCalculationKind,
  {
    symbol: string;
    title: string;
    style: { color: string; fontSize: string; fontWeight: string };
  }
> = {
  average: {
    symbol: "x̄",
    title: "Среднее",
    style: { color: "#475569", fontSize: "1.1em", fontWeight: "700" },
  },
  sum: {
    symbol: "Σ",
    title: "Сумма",
    style: { color: "#475569", fontSize: "1.1em", fontWeight: "700" },
  },
  "weighted-average": {
    symbol: "∑w",
    title: "Средневзвешенное",
    style: { color: "#475569", fontSize: "0.8em", fontWeight: "800" },
  },
};

const CALCULATION_TOOLTIP_TITLES: Record<ReportTableValueCalculationKind, string> = {
  average: "Среднее значение",
  sum: "Сумма за период",
  "weighted-average": "Средневзвешенное значение",
};

function formatTooltipDate(value: string) {
  const match = value.match(isoDatePattern);

  if (!match) {
    return value;
  }

  return `${match[3]}.${match[2]}.${match[1]}`;
}

function formatTooltipValue(value: ReportTableValue) {
  const formattedValue = formatMetricValue(value);

  return formattedValue === "" && value === 0 ? "0" : formattedValue;
}

export function getMetricCellPresentation(
  value: ReportTableValue | undefined,
  calculationKind?: ReportTableValueCalculationKind,
) {
  const displayValue = formatMetricValue(value);

  return {
    displayValue,
    decoration:
      calculationKind && displayValue !== "" && displayValue !== "—"
        ? CALCULATION_DECORATIONS[calculationKind]
        : null,
  };
}

export function getMetricCellTooltip(
  value: ReportTableValue | undefined,
  calculationKind?: ReportTableValueCalculationKind,
  context: MetricCellTooltipContext = {},
) {
  const valueDescription =
    value == null
      ? "Нет данных"
      : `${
          calculationKind ? CALCULATION_TOOLTIP_TITLES[calculationKind] : "Дневное значение"
        }: ${formatTooltipValue(value)}`;
  const dateDescription = context.date ? `Дата: ${formatTooltipDate(context.date)}` : null;
  const periodDescription =
    context.dateFrom && context.dateTo
      ? `Период: ${formatTooltipDate(context.dateFrom)} — ${formatTooltipDate(context.dateTo)}`
      : null;

  return [valueDescription, dateDescription, periodDescription].filter(Boolean).join("\n");
}
