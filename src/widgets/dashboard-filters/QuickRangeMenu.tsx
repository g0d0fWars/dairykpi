import {
  addDays,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isBefore,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfQuarter,
} from "date-fns";
import { useEffect, useState } from "react";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";
import { DateRangeFields } from "./DateRangeFields";

type RangePreset = "today" | "week" | "month" | "quarter";

export type QuickRangeMenuProps = {
  filters: DashboardFilters;
  today: string;
  onApplyRange: (dateFrom: string, dateTo: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onClose: () => void;
};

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

const weekDayLabels = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];

const presetButtons: Array<[RangePreset, string]> = [
  ["today", "Сегодня"],
  ["week", "7 дней"],
  ["month", "Месяц"],
  ["quarter", "Квартал"],
];

function toDate(value: string) {
  return parseISO(value);
}

function toDateValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function getCalendarStart(month: Date) {
  const day = getDay(month);
  const mondayOffset = day === 0 ? -6 : 1 - day;

  return addDays(month, mondayOffset);
}

function buildCalendarDays(month: Date) {
  const start = getCalendarStart(startOfMonth(month));

  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

function getMonthLabel(month: Date) {
  return `${monthNames[month.getMonth()]} ${format(month, "yyyy")}`;
}

export function QuickRangeMenu({
  filters,
  today,
  onApplyRange,
  onDateFromChange,
  onDateToChange,
  onClose,
}: QuickRangeMenuProps) {
  const todayDate = toDate(today);
  const selectedFrom = toDate(filters.dateFrom);
  const selectedTo = toDate(filters.dateTo);
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(selectedTo));
  const calendarDays = buildCalendarDays(calendarMonth);

  useEffect(() => {
    setCalendarMonth(startOfMonth(toDate(filters.dateTo)));
  }, [filters.dateTo]);

  function handlePreset(preset: RangePreset) {
    if (preset === "today") {
      onApplyRange(today, today);
      setCalendarMonth(startOfMonth(todayDate));
      return;
    }

    if (preset === "week") {
      onApplyRange(toDateValue(addDays(todayDate, -6)), today);
      setCalendarMonth(startOfMonth(todayDate));
      return;
    }

    if (preset === "month") {
      onApplyRange(toDateValue(startOfMonth(todayDate)), today);
      setCalendarMonth(startOfMonth(todayDate));
      return;
    }

    onApplyRange(toDateValue(startOfQuarter(todayDate)), today);
    setCalendarMonth(startOfMonth(todayDate));
  }

  function handleCalendarDayClick(day: Date) {
    if (isAfter(day, todayDate)) {
      return;
    }

    const dayValue = toDateValue(day);

    if (isBefore(day, selectedTo) || isSameDay(day, selectedTo)) {
      onDateFromChange(dayValue);
      return;
    }

    onDateToChange(dayValue);
  }

  return (
    <div
      role="dialog"
      aria-label="Выбор периода"
      className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(92vw,34rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-950/10"
    >
      <div className="grid gap-3 sm:grid-cols-4">
        {presetButtons.map(([preset, label]) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePreset(preset)}
            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
          >
            {label}
          </button>
        ))}
      </div>

      <DateRangeFields
        dateFrom={filters.dateFrom}
        dateTo={filters.dateTo}
        today={today}
        onDateFromChange={onDateFromChange}
        onDateToChange={onDateToChange}
      />

      <div className="mt-4 rounded-xl bg-slate-50 p-3">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="Предыдущий месяц"
            onClick={() => setCalendarMonth((month) => addDays(startOfMonth(month), -1))}
            className="cursor-pointer rounded-lg px-2 py-1 text-lg text-slate-500 hover:bg-white"
          >
            ‹
          </button>
          <p className="text-sm font-bold text-slate-900">
            {getMonthLabel(calendarMonth)}
          </p>
          <button
            type="button"
            aria-label="Следующий месяц"
            disabled={
              startOfMonth(addDays(endOfMonth(calendarMonth), 1)) >
              startOfMonth(todayDate)
            }
            onClick={() =>
              setCalendarMonth((month) =>
                startOfMonth(addDays(endOfMonth(month), 1)),
              )
            }
            className="cursor-pointer rounded-lg px-2 py-1 text-lg text-slate-500 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase text-slate-500">
          {weekDayLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1">
          {calendarDays.map((day) => {
            const dayValue = toDateValue(day);
            const isCurrentMonth =
              !isBefore(day, startOfMonth(calendarMonth)) &&
              !isAfter(day, endOfMonth(calendarMonth));
            const isFuture = isAfter(day, todayDate);
            const isEdge = isSameDay(day, selectedFrom) || isSameDay(day, selectedTo);
            const isInRange = isWithinInterval(day, {
              start: selectedFrom,
              end: selectedTo,
            });

            return (
              <button
                key={dayValue}
                type="button"
                disabled={isFuture}
                onClick={() => handleCalendarDayClick(day)}
                className={cn(
                  "h-9 cursor-pointer rounded-lg text-sm font-semibold transition",
                  isCurrentMonth ? "text-slate-700" : "text-slate-300",
                  isInRange && !isEdge ? "bg-emerald-50" : undefined,
                  isEdge ? "bg-emerald-700 text-white shadow-sm" : undefined,
                  isFuture
                    ? "cursor-not-allowed text-slate-300 opacity-50"
                    : "hover:bg-emerald-100 hover:text-emerald-900",
                )}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex justify-between gap-3">
        <button
          type="button"
          onClick={() => handlePreset("week")}
          className="cursor-pointer rounded-lg border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
        >
          Сбросить
        </button>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg bg-emerald-700 px-6 py-2 text-sm font-bold text-white shadow-sm shadow-emerald-900/20 hover:bg-emerald-800"
        >
          Применить
        </button>
      </div>
    </div>
  );
}
