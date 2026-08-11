import { roundMetric } from "./metric-math";

export function calculatePositivePeriodAverage(
  values: readonly (number | null | undefined)[],
  roundToInteger: boolean,
) {
  const positiveValues = values.filter(
    (value): value is number => value != null && Number.isFinite(value) && value > 0,
  );

  if (positiveValues.length === 0) {
    return null;
  }

  const average = positiveValues.reduce((total, value) => total + value, 0) / positiveValues.length;
  return roundToInteger ? Math.round(average) : roundMetric(average);
}
