import { addDays, format, parseISO } from "date-fns";

export function buildDateColumns(dateFrom: string, dateTo: string) {
  const dates: string[] = [];
  let cursor = parseISO(dateFrom);
  const end = parseISO(dateTo);

  while (cursor <= end) {
    dates.push(format(cursor, "yyyy-MM-dd"));
    cursor = addDays(cursor, 1);
  }

  return dates;
}
