import { isAfter, isSameDay, isWithinInterval, startOfMonth } from "date-fns";
import { CalendarDays, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { formatDisplayDate } from "@/features/dashboard-filters/date-input";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";
import {
  buildCalendarDays,
  type DashboardDateRange,
  getCalendarDayNumberLabel,
  getCalendarMonthRange,
  getCalendarQuarterRange,
  getCalendarYearRange,
  getDayLabel,
  getMonthLabel,
  getNextCalendarMonth,
  getPreviousCalendarMonth,
  getQuickRange,
  getQuickRangeMode,
  isCurrentCalendarMonthDay,
  isNextCalendarMonthDisabled,
  toDate,
  toDateValue,
} from "./quick-range-calendar";

type PeriodMode = "yesterday" | "week" | "month" | "quarter" | "year" | "custom";

export type QuickRangeMenuProps = {
  filters: DashboardFilters;
  latestAvailableDate: string;
  onApplyRange: (dateFrom: string, dateTo: string) => void;
  onClose: () => void;
};

const periodModes: Array<{ value: PeriodMode; label: string }> = [
  { value: "yesterday", label: "Вчера" },
  { value: "week", label: "7 дней" },
  { value: "month", label: "Месяц" },
  { value: "quarter", label: "Квартал" },
  { value: "year", label: "Год" },
  { value: "custom", label: "Свой период" },
];
const weekDayLabels = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const quarterLabels = ["I квартал", "II квартал", "III квартал", "IV квартал"];

function formatRange(dateFrom: string, dateTo: string) {
  if (!dateFrom) {
    return "Начните с даты";
  }

  if (!dateTo || dateFrom === dateTo) {
    return formatDisplayDate(dateFrom);
  }

  return `${formatDisplayDate(dateFrom)} — ${formatDisplayDate(dateTo)}`;
}

function getMonthName(month: number) {
  const value = new Intl.DateTimeFormat("ru-RU", { month: "short" })
    .format(new Date(2026, month - 1, 1))
    .replace(".", "");

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function rangesEqual(dateFrom: string, dateTo: string, range: DashboardDateRange) {
  return dateFrom === range.dateFrom && dateTo === range.dateTo;
}

export function QuickRangeMenu({
  filters,
  latestAvailableDate,
  onApplyRange,
  onClose,
}: QuickRangeMenuProps) {
  const latestAvailableDateObject = toDate(latestAvailableDate);
  const latestYear = latestAvailableDateObject.getFullYear();
  const [draftMode, setDraftMode] = useState<PeriodMode>(() =>
    getQuickRangeMode(filters.dateFrom, filters.dateTo, latestAvailableDate),
  );
  const [draftFrom, setDraftFrom] = useState(filters.dateFrom);
  const [draftTo, setDraftTo] = useState(filters.dateTo);
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(toDate(filters.dateTo)));
  const [periodYear, setPeriodYear] = useState(() => toDate(filters.dateFrom).getFullYear());
  const [yearPageStart, setYearPageStart] = useState(
    () => Math.min(toDate(filters.dateFrom).getFullYear(), latestYear) - 11,
  );
  const [hoveredDateValue, setHoveredDateValue] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const calendarDays = useMemo(() => buildCalendarDays(calendarMonth), [calendarMonth]);
  const yearOptions = Array.from({ length: 12 }, (_, index) => yearPageStart + index);
  const previewTo = draftTo || hoveredDateValue || draftFrom;
  const previewFrom = previewTo < draftFrom ? previewTo : draftFrom;
  const previewEnd = previewTo < draftFrom ? draftFrom : previewTo;
  const previewRange = {
    start: toDate(previewFrom),
    end: toDate(previewEnd),
  };

  function setDraftRange(range: DashboardDateRange) {
    setDraftFrom(range.dateFrom);
    setDraftTo(range.dateTo);
    setHoveredDateValue(null);
  }

  function selectMode(mode: PeriodMode) {
    setDraftMode(mode);

    if (mode === "yesterday" || mode === "week") {
      setDraftRange(getQuickRange(mode, latestAvailableDate));
    }
  }

  function changePeriodYear(amount: number) {
    setPeriodYear((value) => Math.min(latestYear, value + amount));
  }

  function handleCalendarDayClick(day: Date) {
    if (isAfter(day, latestAvailableDateObject)) {
      return;
    }

    const dayValue = toDateValue(day);

    if (!draftFrom || draftTo) {
      setDraftFrom(dayValue);
      setDraftTo("");
      setHoveredDateValue(null);
      return;
    }

    if (dayValue < draftFrom) {
      setDraftTo(draftFrom);
      setDraftFrom(dayValue);
    } else {
      setDraftTo(dayValue);
    }
    setHoveredDateValue(null);
  }

  function applyRange() {
    if (!draftFrom || !draftTo) {
      return;
    }

    const [dateFrom, dateTo] = draftFrom <= draftTo ? [draftFrom, draftTo] : [draftTo, draftFrom];
    onApplyRange(dateFrom, dateTo);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-label="Выбор периода"
      className="absolute left-0 right-auto top-[calc(100%+0.5rem)] z-50 w-[calc(100vw-2rem)] rounded-2xl border border-sky-200 bg-white p-2 shadow-2xl shadow-sky-950/15 sm:left-auto sm:right-0 sm:w-[min(92vw,26rem)]"
    >
      <div className="grid grid-cols-3 gap-0.5 rounded-xl bg-sky-50 p-0.5 sm:grid-cols-6">
        {periodModes.map((mode) => (
          <button
            key={mode.value}
            type="button"
            role="tab"
            aria-selected={draftMode === mode.value}
            onClick={() => selectMode(mode.value)}
            className={cn(
              "min-w-0 cursor-pointer rounded-lg px-1 py-1.5 text-[0.7rem] font-extrabold leading-tight transition",
              draftMode === mode.value
                ? "bg-sky-700 text-white shadow-sm shadow-sky-900/20"
                : "text-slate-600 hover:bg-sky-100 hover:text-sky-900",
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {draftMode === "yesterday" || draftMode === "week" ? (
        <div className="mt-1.5 grid min-h-28 place-content-center gap-1.5 rounded-xl border border-sky-100 bg-sky-50/40 text-center text-slate-600">
          <CalendarDays className="mx-auto size-5 text-sky-700" aria-hidden="true" />
          <span className="text-xs font-semibold">
            {draftMode === "yesterday"
              ? "Последняя доступная дата"
              : "Последние 7 календарных дней"}
          </span>
          <strong className="text-sm text-sky-950">{formatRange(draftFrom, draftTo)}</strong>
        </div>
      ) : null}

      {draftMode === "month" ? (
        <div className="mt-1.5 min-h-32 rounded-xl border border-sky-100 bg-sky-50/30 p-2">
          <PeriodNavigation
            label={String(periodYear)}
            nextDisabled={periodYear >= latestYear}
            onPrevious={() => changePeriodYear(-1)}
            onNext={() => changePeriodYear(1)}
          />
          <div className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => {
              const range = getCalendarMonthRange(periodYear, month, latestAvailableDate);
              const disabled = isAfter(
                new Date(periodYear, month - 1, 1),
                latestAvailableDateObject,
              );

              return (
                <PeriodOption
                  key={month}
                  disabled={disabled}
                  selected={rangesEqual(draftFrom, draftTo, range)}
                  onClick={() => setDraftRange(range)}
                >
                  {getMonthName(month)}
                </PeriodOption>
              );
            })}
          </div>
        </div>
      ) : null}

      {draftMode === "quarter" ? (
        <div className="mt-1.5 min-h-32 rounded-xl border border-sky-100 bg-sky-50/30 p-2">
          <PeriodNavigation
            label={String(periodYear)}
            nextDisabled={periodYear >= latestYear}
            onPrevious={() => changePeriodYear(-1)}
            onNext={() => changePeriodYear(1)}
          />
          <div className="grid grid-cols-2 gap-2">
            {quarterLabels.map((label, index) => {
              const quarter = index + 1;
              const range = getCalendarQuarterRange(periodYear, quarter, latestAvailableDate);
              const disabled = isAfter(
                new Date(periodYear, index * 3, 1),
                latestAvailableDateObject,
              );

              return (
                <PeriodOption
                  key={label}
                  disabled={disabled}
                  selected={rangesEqual(draftFrom, draftTo, range)}
                  onClick={() => setDraftRange(range)}
                  className="grid min-h-12 gap-0.5 text-left"
                >
                  <strong>{label}</strong>
                  <span className="truncate text-[0.65rem] font-semibold text-slate-500">
                    {formatRange(range.dateFrom, range.dateTo)}
                  </span>
                </PeriodOption>
              );
            })}
          </div>
        </div>
      ) : null}

      {draftMode === "year" ? (
        <div className="mt-1.5 min-h-32 rounded-xl border border-sky-100 bg-sky-50/30 p-2">
          <PeriodNavigation
            label={`${yearPageStart} — ${Math.min(yearPageStart + 11, latestYear)}`}
            nextDisabled={yearPageStart + 12 > latestYear}
            onPrevious={() => setYearPageStart((value) => value - 12)}
            onNext={() => setYearPageStart((value) => value + 12)}
          />
          <div className="grid grid-cols-3 gap-1.5">
            {yearOptions.map((year) => {
              const range = getCalendarYearRange(year, latestAvailableDate);

              return (
                <PeriodOption
                  key={year}
                  disabled={year > latestYear}
                  selected={rangesEqual(draftFrom, draftTo, range)}
                  onClick={() => setDraftRange(range)}
                >
                  {year}
                </PeriodOption>
              );
            })}
          </div>
        </div>
      ) : null}

      {draftMode === "custom" ? (
        <div className="mt-1.5 min-h-32 rounded-xl border border-sky-100 bg-sky-50/30 p-2">
          <PeriodNavigation
            label={getMonthLabel(calendarMonth)}
            nextDisabled={isNextCalendarMonthDisabled(calendarMonth, latestAvailableDateObject)}
            onPrevious={() => setCalendarMonth(getPreviousCalendarMonth)}
            onNext={() => setCalendarMonth(getNextCalendarMonth)}
          />

          <div className="grid grid-cols-7 gap-0.5 text-center text-[0.65rem] font-extrabold uppercase text-slate-500">
            {weekDayLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-0.5">
            {calendarDays.map((day) => {
              const dayValue = toDateValue(day);
              const isCurrentMonth = isCurrentCalendarMonthDay(day, calendarMonth);
              const isFuture = isAfter(day, latestAvailableDateObject);
              const isEdge = isSameDay(day, previewRange.start) || isSameDay(day, previewRange.end);
              const isInRange = isWithinInterval(day, previewRange);

              return (
                <button
                  key={dayValue}
                  type="button"
                  aria-label={getDayLabel(day)}
                  aria-pressed={isEdge}
                  disabled={isFuture}
                  onClick={() => handleCalendarDayClick(day)}
                  onFocus={() => {
                    if (!isFuture && !draftTo) setHoveredDateValue(dayValue);
                  }}
                  onMouseEnter={() => {
                    if (!isFuture && !draftTo) setHoveredDateValue(dayValue);
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-md text-[0.7rem] font-semibold transition",
                    isCurrentMonth ? "text-slate-700" : "text-slate-300",
                    isInRange && !isEdge ? "bg-sky-100 text-sky-950" : undefined,
                    isEdge ? "bg-sky-700 text-white shadow-sm shadow-sky-900/20" : undefined,
                    isFuture
                      ? "cursor-not-allowed opacity-35"
                      : "hover:bg-sky-100 hover:text-sky-950",
                  )}
                >
                  {getCalendarDayNumberLabel(day)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-1.5 flex items-end justify-between gap-2 border-t border-sky-100 px-1 pt-2">
        <div className="grid min-w-0 gap-0.5">
          <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-slate-500">
            Выбрано
          </span>
          <strong className="truncate text-xs text-sky-950">
            {formatRange(draftFrom, draftTo)}
          </strong>
        </div>
        <button
          type="button"
          disabled={!draftFrom || !draftTo}
          onClick={applyRange}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-sky-700 px-2.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Check className="size-4" aria-hidden="true" />
          Применить
        </button>
      </div>
    </div>
  );
}

function PeriodNavigation({
  label,
  nextDisabled,
  onPrevious,
  onNext,
}: {
  label: string;
  nextDisabled: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mb-2 grid grid-cols-[1.75rem_1fr_1.75rem] items-center gap-2 text-center text-sm font-bold text-sky-950">
      <NavigationButton label="Назад" onClick={onPrevious}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </NavigationButton>
      <span>{label}</span>
      <NavigationButton label="Вперёд" disabled={nextDisabled} onClick={onNext}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </NavigationButton>
    </div>
  );
}

function NavigationButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 cursor-pointer place-items-center rounded-lg border border-sky-200 bg-white text-sky-700 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function PeriodOption({
  selected,
  disabled,
  onClick,
  className,
  children,
}: {
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "min-h-8 cursor-pointer rounded-lg border px-2 py-1 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-35",
        selected
          ? "border-sky-500 bg-sky-100 text-sky-900"
          : "border-sky-100 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50",
        className,
      )}
    >
      {children}
    </button>
  );
}
