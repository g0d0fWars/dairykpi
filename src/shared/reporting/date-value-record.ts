export function buildDateValueRecord<TValue>(
  dateColumns: readonly string[],
  getValue: (dateColumn: string, index: number) => TValue,
) {
  return Object.fromEntries(
    dateColumns.map((dateColumn, index) => [dateColumn, getValue(dateColumn, index)]),
  ) as Record<string, TValue>;
}
