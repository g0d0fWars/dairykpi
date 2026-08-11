export function calculateHerdPeriodAverage(
  values: readonly (number | null | undefined)[],
): number | null {
  const positiveValues = values.filter(
    (value): value is number => typeof value === "number" && Number.isFinite(value) && value > 0,
  );

  if (positiveValues.length === 0) {
    return null;
  }

  const total = positiveValues.reduce((sum, value) => sum + value, 0);
  return Math.round(total / positiveValues.length);
}
