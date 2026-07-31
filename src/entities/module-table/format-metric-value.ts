import type { ReportTableValue } from "@/shared/reporting/table-config";

const groupedNumberFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 20,
});

const numericValuePattern = /^[-+]?(?:\d+|\d{1,3}(?:[ \u00A0\u202F]\d{3})+)(?:[.,]\d+)?$/;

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

  const parsedValue = Number(
    normalizedValue.replace(/[ \u00A0\u202F]/g, "").replace(",", "."),
  );

  return Number.isFinite(parsedValue) ? formatGroupedNumber(parsedValue) : value;
}
