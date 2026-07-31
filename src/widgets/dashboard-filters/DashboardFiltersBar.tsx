import { Calendar, ChartPie, ChevronDown, Download, Table2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FARM_OPTIONS, getLatestAvailableDateValue } from "@/features/dashboard-filters/constants";
import { formatDisplayDate } from "@/features/dashboard-filters/date-input";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";
import { FarmSelect } from "./FarmSelect";
import { FilterBarSummary } from "./FilterBarSummary";
import { QuickRangeMenu } from "./QuickRangeMenu";

type DashboardFiltersBarProps = {
  filters: DashboardFilters;
  onChange: <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => void;
  onExport?: () => void | Promise<void>;
  isExportDisabled?: boolean;
  isAnalyticsActive?: boolean;
  onToggleAnalytics?: () => void;
};

type OpenPanel = "farm" | "period" | null;

export function DashboardFiltersBar({
  filters,
  onChange,
  onExport,
  isExportDisabled = false,
  isAnalyticsActive = false,
  onToggleAnalytics,
}: DashboardFiltersBarProps) {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestAvailableDate = getLatestAvailableDateValue();
  const periodLabel = `${formatDisplayDate(filters.dateFrom)} — ${formatDisplayDate(
    filters.dateTo,
  )}`;

  useEffect(() => {
    if (openPanel === null) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const container = containerRef.current;

      if (!container || !(event.target instanceof Node)) {
        return;
      }

      if (!container.contains(event.target)) {
        setOpenPanel(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openPanel]);

  function togglePanel(panel: Exclude<OpenPanel, null>) {
    setOpenPanel((currentPanel) => (currentPanel === panel ? null : panel));
  }

  function setRange(dateFrom: string, dateTo: string) {
    onChange("dateFrom", dateFrom);
    onChange("dateTo", dateTo);
  }

  return (
    <div
      ref={containerRef}
      className="relative flex min-w-0 flex-wrap gap-3 xl:items-center xl:justify-end"
    >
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
          className="inline-flex h-12 w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl border border-sky-900/20 bg-white px-4 text-left text-sm font-semibold text-slate-900 shadow-sm transition hover:border-sky-700/50 hover:bg-sky-50/40 sm:min-w-[19rem] lg:w-auto"
        >
          <span className="inline-flex items-center gap-2">
            <Calendar className="size-4 text-sky-700" />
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
            latestAvailableDate={latestAvailableDate}
            onApplyRange={setRange}
            onClose={() => setOpenPanel(null)}
          />
        ) : null}
      </div>

      {onToggleAnalytics ? (
        <button
          type="button"
          onClick={onToggleAnalytics}
          aria-pressed={isAnalyticsActive}
          className={cn(
            "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 text-sm font-bold shadow-sm transition",
            isAnalyticsActive
              ? "border-sky-800 bg-sky-900 text-white hover:bg-sky-800"
              : "border-slate-200 bg-white text-slate-800 hover:border-sky-700/30 hover:bg-sky-50/50",
          )}
        >
          {isAnalyticsActive ? <Table2 className="size-4" /> : <ChartPie className="size-4" />}
          {isAnalyticsActive ? "Таблицы" : "Аналитика"}
        </button>
      ) : null}

      <button
        type="button"
        onClick={onExport}
        disabled={isExportDisabled}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-sky-700/30 hover:bg-sky-50/50",
          isExportDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        )}
      >
        <Download className="size-4" />
        Экспорт
      </button>
    </div>
  );
}
