import { Calendar, ChevronDown, Download } from "lucide-react";
import { useState } from "react";
import {
  FARM_OPTIONS,
  getTodayDateValue,
} from "@/features/dashboard-filters/constants";
import { formatDisplayDate } from "@/features/dashboard-filters/date-input";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";
import { FarmSelect } from "./FarmSelect";
import { FilterBarSummary } from "./FilterBarSummary";
import { QuickRangeMenu } from "./QuickRangeMenu";

type DashboardFiltersBarProps = {
  filters: DashboardFilters;
  onChange: <K extends keyof DashboardFilters>(
    key: K,
    value: DashboardFilters[K],
  ) => void;
  onExport?: () => void;
  isExportDisabled?: boolean;
};

type OpenPanel = "farm" | "period" | null;

export function DashboardFiltersBar({
  filters,
  onChange,
  onExport,
  isExportDisabled = false,
}: DashboardFiltersBarProps) {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const today = getTodayDateValue();
  const periodLabel = `${formatDisplayDate(filters.dateFrom)} — ${formatDisplayDate(
    filters.dateTo,
  )}`;

  function togglePanel(panel: Exclude<OpenPanel, null>) {
    setOpenPanel((currentPanel) => (currentPanel === panel ? null : panel));
  }

  function setRange(dateFrom: string, dateTo: string) {
    onChange("dateFrom", dateFrom);
    onChange("dateTo", dateTo);
  }

  return (
    <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
      <FilterBarSummary filters={filters} />
      <FarmSelect
        value={filters.farm}
        farms={FARM_OPTIONS}
        isOpen={openPanel === "farm"}
        onToggle={() => togglePanel("farm")}
        onChange={(farm) => {
          onChange("farm", farm);
          setOpenPanel(null);
        }}
      />

      <div className="relative">
        <button
          type="button"
          aria-expanded={openPanel === "period"}
          aria-haspopup="dialog"
          onClick={() => togglePanel("period")}
          className="inline-flex h-12 w-full min-w-[19rem] cursor-pointer items-center justify-between gap-3 rounded-xl border border-emerald-900/20 bg-white px-4 text-left text-sm font-semibold text-slate-900 shadow-sm transition hover:border-emerald-700/50 hover:bg-emerald-50/40 lg:w-auto"
        >
          <span className="inline-flex items-center gap-2">
            <Calendar className="size-4 text-emerald-700" />
            <span className="text-slate-500">Период</span>
          </span>
          <span>{periodLabel}</span>
          <ChevronDown
            className={cn(
              "size-4 text-slate-500 transition-transform",
              openPanel === "period" ? "rotate-180" : undefined,
            )}
          />
        </button>

        {openPanel === "period" ? (
          <QuickRangeMenu
            filters={filters}
            today={today}
            onApplyRange={setRange}
            onDateFromChange={(dateFrom) => onChange("dateFrom", dateFrom)}
            onDateToChange={(dateTo) => onChange("dateTo", dateTo)}
            onClose={() => setOpenPanel(null)}
          />
        ) : null}
      </div>

      <button
        type="button"
        onClick={onExport}
        disabled={isExportDisabled}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-emerald-700/30 hover:bg-emerald-50/50",
          isExportDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        )}
      >
        <Download className="size-4" />
        Экспорт
      </button>
    </div>
  );
}
