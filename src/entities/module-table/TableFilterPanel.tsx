import type { Dispatch, SetStateAction } from "react";
import { ChevronDown, FilterX, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/shared/lib/class-names";
import { FILTER_TYPES, type FilterType, type TableFilterRowOption } from "./table-filter";
import type { TableFilterState } from "./table-filter";

type TableFilterPanelProps = {
  filterPanelId: string;
  rowOptions: readonly TableFilterRowOption[];
  tableFilter: TableFilterState;
  setTableFilter: Dispatch<SetStateAction<TableFilterState>>;
  isOpen: boolean;
  isActive: boolean;
  isClearDisabled: boolean;
  onToggle: () => void;
  onClear: () => void;
};

export function TableFilterPanel({
  filterPanelId,
  rowOptions,
  tableFilter,
  setTableFilter,
  isOpen,
  isActive,
  isClearDisabled,
  onToggle,
  onClear,
}: TableFilterPanelProps) {
  return (
    <div
      className={cn(
        "overflow-hidden border-b border-sky-900/10 bg-sky-50/25 px-2 py-1.5",
        isOpen ? "shadow-[inset_0_-1px_0_rgba(14,116,144,0.04)]" : undefined,
      )}
    >
      <div className="flex flex-col gap-1.5 xl:flex-row xl:items-center">
        <button
          type="button"
          aria-controls={filterPanelId}
          aria-expanded={isOpen}
          className={cn(
            "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-bold uppercase transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300",
            isOpen || isActive
              ? "border-sky-700/35 bg-sky-50 text-sky-800"
              : "border-sky-900/10 bg-white text-sky-800 hover:border-sky-700/50 hover:bg-sky-50/40",
          )}
          onClick={onToggle}
        >
          <span className="relative grid size-4 place-items-center">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-sky-600 ring-1 ring-white"
              />
            ) : null}
          </span>
          <span>Фильтр</span>
          <ChevronDown
            aria-hidden="true"
            className={cn("size-4 transition-transform", isOpen ? "rotate-180" : undefined)}
          />
        </button>

        <div
          id={filterPanelId}
          aria-hidden={!isOpen}
          className={cn(
            "grid min-w-0 origin-left items-center gap-1.5 overflow-hidden transition-[max-width,max-height,opacity,transform] duration-300 ease-out motion-reduce:transition-none md:grid-cols-[minmax(8.5rem,0.34fr)_minmax(5.5rem,0.18fr)_minmax(12rem,0.7fr)_2rem] xl:max-w-3xl xl:flex-1",
            isOpen
              ? "max-h-96 max-w-full translate-x-0 opacity-100"
              : "pointer-events-none max-h-0 max-w-0 -translate-x-3 opacity-0",
          )}
        >
          <select
            aria-label="Строка фильтра"
            className="h-8 w-full cursor-pointer rounded-md border border-sky-900/20 bg-white px-2 text-xs font-semibold text-slate-700 outline-none transition hover:border-sky-700/50 hover:bg-sky-50/40 focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            disabled={!isOpen}
            value={tableFilter.rowId}
            onChange={(event) => {
              const rowId = event.currentTarget.value;

              setTableFilter((current) => ({
                ...current,
                rowId,
              }));
            }}
          >
            <option value="">Все показатели</option>
            {rowOptions.map((row) => (
              <option key={row.id} value={row.id}>
                {row.level > 0 ? `  ${row.label}` : row.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Условие фильтра"
            className="h-8 w-full cursor-pointer rounded-md border border-sky-900/20 bg-white px-2 text-xs font-semibold text-slate-700 outline-none transition hover:border-sky-700/50 hover:bg-sky-50/40 focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            disabled={!isOpen}
            value={tableFilter.type}
            onChange={(event) => {
              const type = event.currentTarget.value as FilterType;

              setTableFilter((current) => ({
                ...current,
                type,
              }));
            }}
          >
            {FILTER_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>

          <label className="relative block min-w-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-sky-700"
            />
            <input
              aria-label="Значение фильтра"
              className="h-8 w-full rounded-md border border-sky-900/20 bg-white pl-7 pr-2.5 text-xs font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-sky-700/50 hover:bg-sky-50/40 focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              placeholder="Поиск или число по датам"
              type="search"
              disabled={!isOpen}
              value={tableFilter.value}
              onChange={(event) => {
                const value = event.currentTarget.value;

                setTableFilter((current) => ({
                  ...current,
                  value,
                }));
              }}
            />
          </label>

          <button
            type="button"
            aria-label="Очистить фильтр таблицы"
            title="Очистить фильтр таблицы"
            className={cn(
              "grid size-8 place-items-center rounded-md border border-sky-900/20 bg-white text-slate-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300",
              isActive
                ? "cursor-pointer hover:border-sky-600 hover:bg-sky-50 hover:text-sky-700"
                : "cursor-not-allowed opacity-45",
            )}
            disabled={isClearDisabled}
            onClick={onClear}
          >
            <FilterX aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
