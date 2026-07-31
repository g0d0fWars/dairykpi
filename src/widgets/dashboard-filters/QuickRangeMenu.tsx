import { addDays, isAfter, isSameDay, isWithinInterval, startOfMonth, subMonths } from "date-fns";
import { useEffect, useState } from "react";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";
import {
  buildCalendarDays,
  getCalendarDayNumberLabel,
  getDayLabel,
  getMonthLabel,
  getNextCalendarMonth,
  getPreviousCalendarMonth,
  isCurrentCalendarMonthDay,
  isNextCalendarMonthDisabled,
  presetButtons,
  toDate,
  toDateValue,
  type RangePreset,
} from "./quick-range-calendar";

type SelectionStep = { mode: "start" | "end"; start: string | null };

export type QuickRangeMenuProps = {
  filters: DashboardFilters;
  latestAvailableDate: string;
  onApplyRange: (dateFrom: string, dateTo: string) => void;
  onClose: () => void;
};

const weekDayLabels = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];

export function QuickRangeMenu({
  filters,
  latestAvailableDate,
  onApplyRange,
  onClose,
}: QuickRangeMenuProps) {
  const latestAvailableDateObject = toDate(latestAvailableDate);
  const selectedTo = toDate(filters.dateTo);
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(selectedTo));
  const [selectionStep, setSelectionStep] = useState<SelectionStep>({
    mode: "start",
    start: null,
  });
  const [hoveredDateValue, setHoveredDateValue] = useState<string | null>(null);
  const calendarDays = buildCalendarDays(calendarMonth);
  const pendingStartValue = selectionStep.mode === "end" ? selectionStep.start : null;
  let visibleRangeFromValue = filters.dateFrom;
  let visibleRangeToValue = filters.dateTo;

  if (pendingStartValue) {
    const previewEndValue = hoveredDateValue ?? pendingStartValue;
    visibleRangeFromValue =
      previewEndValue < pendingStartValue ? previewEndValue : pendingStartValue;
    visibleRangeToValue = previewEndValue < pendingStartValue ? pendingStartValue : previewEndValue;
  }

  const visibleRangeFrom = toDate(visibleRangeFromValue);
  const visibleRangeTo = toDate(visibleRangeToValue);

  useEffect(() => {
    setCalendarMonth(startOfMonth(toDate(filters.dateTo)));
  }, [filters.dateTo]);

  function handlePreset(preset: RangePreset) {
    if (preset === "yesterday") {
      onApplyRange(latestAvailableDate, latestAvailableDate);
      setCalendarMonth(startOfMonth(latestAvailableDateObject));
      setSelectionStep({ mode: "start", start: null });
      setHoveredDateValue(null);
      onClose();
      return;
    }

    if (preset === "week") {
      onApplyRange(toDateValue(addDays(latestAvailableDateObject, -6)), latestAvailableDate);
      setCalendarMonth(startOfMonth(latestAvailableDateObject));
      setSelectionStep({ mode: "start", start: null });
      setHoveredDateValue(null);
      onClose();
      return;
    }

    if (preset === "month") {
      onApplyRange(toDateValue(subMonths(latestAvailableDateObject, 1)), latestAvailableDate);
      setCalendarMonth(startOfMonth(latestAvailableDateObject));
      setSelectionStep({ mode: "start", start: null });
      setHoveredDateValue(null);
      onClose();
      return;
    }

    onApplyRange(toDateValue(subMonths(latestAvailableDateObject, 3)), latestAvailableDate);
    setCalendarMonth(startOfMonth(latestAvailableDateObject));
    setSelectionStep({ mode: "start", start: null });
    setHoveredDateValue(null);
    onClose();
  }

  function handleCalendarDayClick(day: Date) {
    if (isAfter(day, latestAvailableDateObject)) {
      return;
    }

    const dayValue = toDateValue(day);

    if (selectionStep.mode === "start") {
      setSelectionStep({ mode: "end", start: dayValue });
      setHoveredDateValue(null);
      setCalendarMonth(startOfMonth(day));
      return;
    }

    const startValue = selectionStep.start ?? filters.dateFrom;
    const [dateFrom, dateTo] =
      dayValue < startValue ? [dayValue, startValue] : [startValue, dayValue];

    onApplyRange(dateFrom, dateTo);

    setSelectionStep({ mode: "start", start: null });
    setHoveredDateValue(null);
    setCalendarMonth(startOfMonth(day));
    onClose();
  }

  function handleCalendarDayPreview(day: Date) {
    if (selectionStep.mode !== "end" || isAfter(day, latestAvailableDateObject)) {
      return;
    }

    setHoveredDateValue(toDateValue(day));
  }

  return (
    <div
      role="dialog"
      aria-label="Выбор периода"
      className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(92vw,22rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-950/10"
    >
      <div className="grid grid-cols-4 gap-1.5">
        {presetButtons.map(([preset, label]) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePreset(preset)}
            className="cursor-pointer rounded-md border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-sky-500 hover:bg-sky-50 hover:text-sky-800"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-lg bg-slate-50 p-2">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            aria-label="Предыдущий месяц"
            onClick={() => setCalendarMonth(getPreviousCalendarMonth)}
            className="cursor-pointer rounded-md px-2 py-0.5 text-base text-slate-500 hover:bg-white"
          >
            ‹
          </button>
          <p className="text-sm font-bold text-slate-900">{getMonthLabel(calendarMonth)}</p>
          <button
            type="button"
            aria-label="Следующий месяц"
            disabled={isNextCalendarMonthDisabled(calendarMonth, latestAvailableDateObject)}
            onClick={() => setCalendarMonth(getNextCalendarMonth)}
            className="cursor-pointer rounded-md px-2 py-0.5 text-base text-slate-500 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-bold uppercase text-slate-500">
          {weekDayLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-1">
          {calendarDays.map((day) => {
            const dayValue = toDateValue(day);
            const isCurrentMonth = isCurrentCalendarMonthDay(day, calendarMonth);
            const isFuture = isAfter(day, latestAvailableDateObject);
            const isEdge = isSameDay(day, visibleRangeFrom) || isSameDay(day, visibleRangeTo);
            const isInRange = isWithinInterval(day, {
              start: visibleRangeFrom,
              end: visibleRangeTo,
            });

            return (
              <button
                key={dayValue}
                type="button"
                aria-label={getDayLabel(day)}
                aria-pressed={isEdge}
                disabled={isFuture}
                onClick={() => handleCalendarDayClick(day)}
                onFocus={() => handleCalendarDayPreview(day)}
                onMouseEnter={() => handleCalendarDayPreview(day)}
                className={cn(
                  "h-7 cursor-pointer rounded-md text-xs font-semibold transition",
                  isCurrentMonth ? "text-slate-700" : "text-slate-300",
                  isInRange && !isEdge ? "bg-sky-100 text-sky-900" : undefined,
                  isEdge ? "bg-sky-700 text-white shadow-sm" : undefined,
                  isFuture
                    ? "cursor-not-allowed text-slate-300 opacity-50"
                    : "hover:bg-sky-100 hover:text-sky-900",
                )}
              >
                {getCalendarDayNumberLabel(day)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
