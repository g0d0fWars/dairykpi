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
