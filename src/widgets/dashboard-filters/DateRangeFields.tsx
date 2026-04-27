import { Calendar } from "lucide-react";
import {
  formatDisplayDate,
  preventDateKeyboardInput,
  preventDatePointerInput,
  preventDateTextInput,
  preventDateTransferInput,
} from "@/features/dashboard-filters/date-input";

export type DateRangeFieldsProps = {
  dateFrom: string;
  dateTo: string;
  today: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
};

export function DateRangeFields({
  dateFrom,
  dateTo,
  today,
  onDateFromChange,
  onDateToChange,
}: DateRangeFieldsProps) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="date-from" className="text-xs font-semibold text-slate-500">
          Дата с
        </label>
        <div
          data-testid="date-shell-date-from"
          className="relative mt-1 rounded-xl border border-slate-200 bg-slate-50"
        >
          <div
            data-testid="date-display-date-from"
            aria-hidden="true"
            className="pointer-events-none flex h-11 items-center px-3 pr-10 text-sm font-semibold text-slate-900"
          >
            {formatDisplayDate(dateFrom)}
          </div>
          <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            id="date-from"
            type="date"
            className="calendar-only-input absolute inset-0 z-10 h-full w-full cursor-default rounded-xl opacity-0 outline-none"
            inputMode="none"
            max={today}
            readOnly
            value={dateFrom}
            onBeforeInput={preventDateTextInput}
            onChange={(event) => onDateFromChange(event.target.value)}
            onClick={preventDatePointerInput}
            onMouseDown={preventDatePointerInput}
            onDrop={preventDateTransferInput}
            onKeyDown={preventDateKeyboardInput}
            onPaste={preventDateTransferInput}
          />
        </div>
      </div>

      <div>
        <label htmlFor="date-to" className="text-xs font-semibold text-slate-500">
          Дата по
        </label>
        <div
          data-testid="date-shell-date-to"
          className="relative mt-1 rounded-xl border border-slate-200 bg-slate-50"
        >
          <div
            data-testid="date-display-date-to"
            aria-hidden="true"
            className="pointer-events-none flex h-11 items-center px-3 pr-10 text-sm font-semibold text-slate-900"
          >
            {formatDisplayDate(dateTo)}
          </div>
          <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            id="date-to"
            type="date"
            className="calendar-only-input absolute inset-0 z-10 h-full w-full cursor-default rounded-xl opacity-0 outline-none"
            inputMode="none"
            max={today}
            min={dateFrom}
            readOnly
            value={dateTo}
            onBeforeInput={preventDateTextInput}
            onChange={(event) => onDateToChange(event.target.value)}
            onClick={preventDatePointerInput}
            onMouseDown={preventDatePointerInput}
            onDrop={preventDateTransferInput}
            onKeyDown={preventDateKeyboardInput}
            onPaste={preventDateTransferInput}
          />
        </div>
      </div>
    </div>
  );
}
