import {
  addDays,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isBefore,
  parseISO,
  startOfMonth,
} from "date-fns";

export type RangePreset = "yesterday" | "week" | "month" | "quarter";
export type QuickRangeMode = "yesterday" | "week" | "custom";
export type DashboardDateRange = { dateFrom: string; dateTo: string };

const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export const presetButtons: Array<[RangePreset, string]> = [
  ["yesterday", "Вчера"],
  ["week", "7 дней"],
  ["month", "Месяц"],
  ["quarter", "Квартал"],
];

export function toDate(value: string) {
  return parseISO(value);
}

export function toDateValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function buildClampedRange(dateFrom: Date, naturalDateTo: Date, latestAvailableDate: string) {
  const latestDate = toDate(latestAvailableDate);
  const dateTo = isAfter(naturalDateTo, latestDate) ? latestDate : naturalDateTo;

  return { dateFrom: toDateValue(dateFrom), dateTo: toDateValue(dateTo) };
}

export function getQuickRange(
  preset: "yesterday" | "week",
  latestAvailableDate: string,
): DashboardDateRange {
  const dateTo = toDate(latestAvailableDate);
  const dateFrom = preset === "week" ? addDays(dateTo, -6) : dateTo;

  return { dateFrom: toDateValue(dateFrom), dateTo: latestAvailableDate };
}

export function getQuickRangeMode(
  dateFrom: string,
  dateTo: string,
  latestAvailableDate: string,
): QuickRangeMode {
  for (const preset of ["yesterday", "week"] as const) {
    const range = getQuickRange(preset, latestAvailableDate);

    if (dateFrom === range.dateFrom && dateTo === range.dateTo) {
      return preset;
    }
  }

  return "custom";
}

export function getCalendarMonthRange(
  year: number,
  month: number,
  latestAvailableDate: string,
): DashboardDateRange {
  const dateFrom = new Date(year, month - 1, 1);

  return buildClampedRange(dateFrom, endOfMonth(dateFrom), latestAvailableDate);
}

export function getCalendarQuarterRange(
  year: number,
  quarter: number,
  latestAvailableDate: string,
): DashboardDateRange {
  const startMonth = (quarter - 1) * 3;

  return buildClampedRange(
    new Date(year, startMonth, 1),
    new Date(year, startMonth + 3, 0),
    latestAvailableDate,
  );
}

export function getCalendarYearRange(
  year: number,
  latestAvailableDate: string,
): DashboardDateRange {
  return buildClampedRange(new Date(year, 0, 1), new Date(year, 11, 31), latestAvailableDate);
}

function getCalendarStart(month: Date) {
  const day = getDay(month);
  const mondayOffset = day === 0 ? -6 : 1 - day;

  return addDays(month, mondayOffset);
}

export function buildCalendarDays(month: Date) {
  const start = getCalendarStart(startOfMonth(month));

  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function getMonthLabel(month: Date) {
  return `${monthNames[month.getMonth()]} ${format(month, "yyyy")}`;
}

export function getDayLabel(day: Date) {
  return format(day, "dd.MM.yyyy");
}

export function getCalendarDayNumberLabel(day: Date) {
  return format(day, "d");
}

export function getPreviousCalendarMonth(month: Date) {
  return addDays(startOfMonth(month), -1);
}

export function getNextCalendarMonth(month: Date) {
  return startOfMonth(addDays(endOfMonth(month), 1));
}

export function isNextCalendarMonthDisabled(month: Date, latestAvailableDate: Date) {
  return getNextCalendarMonth(month) > startOfMonth(latestAvailableDate);
}

export function isCurrentCalendarMonthDay(day: Date, month: Date) {
  return !isBefore(day, startOfMonth(month)) && !isAfter(day, endOfMonth(month));
}
