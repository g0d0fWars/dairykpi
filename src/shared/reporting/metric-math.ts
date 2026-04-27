export function roundMetric(value: number) {
  return Number(value.toFixed(2));
}

export function sumKnownValues(values: Array<number | null | undefined>) {
  const knownValues = values.filter((value): value is number => value != null);

  if (knownValues.length === 0) {
    return null;
  }

  return roundMetric(knownValues.reduce((total, value) => total + value, 0));
}

export function divideKnownValues(
  numerator: number | null,
  denominator: number | null,
) {
  if (numerator == null || denominator == null || denominator <= 0) {
    return null;
  }

  return roundMetric(numerator / denominator);
}
