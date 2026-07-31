import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/shared/lib/class-names";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { TableFilterPanel } from "./TableFilterPanel";
import { TableStatus } from "./TableStatus";
import {
  createEmptyTableFilter,
  getSelectedRowIdForOptions,
  type TableFilterState,
} from "./table-filter";
import { useTabulatorInstance } from "./use-tabulator-instance";
import "./module-table.css";

type ModuleTableProps = {
  config: ReportTableConfig;
  isLoading: boolean;
};

export function ModuleTable({ config, isLoading }: ModuleTableProps) {
  const tableRef = useRef<HTMLDivElement | null>(null);
  const filterPanelId = useId();
  const rowFilterOptions = useMemo(
    () =>
      config.rows.map((row) => ({
        id: row.id,
        label: row.label,
        level: row.level,
      })),
    [config.rows],
  );
  const allRowIds = useMemo(() => rowFilterOptions.map((row) => row.id), [rowFilterOptions]);
  const [tableFilter, setTableFilter] = useState<TableFilterState>(() => createEmptyTableFilter());
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(true);
  const isFilterActive = tableFilter.value.trim().length > 0 || tableFilter.rowId.length > 0;
  const statusContent =
    isLoading || config.rows.length === 0 ? (
      <TableStatus config={config} isLoading={isLoading} />
    ) : null;

  useTabulatorInstance({
    config,
    isLoading,
    tableFilter,
    tableRef,
  });

  useEffect(() => {
    setTableFilter((current) => {
      const nextRowId = getSelectedRowIdForOptions(current.rowId, allRowIds);

      if (nextRowId === current.rowId) {
        return current;
      }

      return {
        ...current,
        rowId: nextRowId,
      };
    });
  }, [allRowIds]);

  function handleClearFilter() {
    setTableFilter(createEmptyTableFilter());
  }

  return (
    <>
      {statusContent}
      <div
        hidden={Boolean(statusContent)}
        className="rounded-xl border border-slate-200 bg-white p-1 shadow-inner shadow-slate-200/40"
      >
        <TableFilterPanel
          filterPanelId={filterPanelId}
          rowOptions={rowFilterOptions}
          tableFilter={tableFilter}
          setTableFilter={setTableFilter}
          isOpen={isFilterPanelOpen}
          isActive={isFilterActive}
          isClearDisabled={!isFilterPanelOpen || !isFilterActive}
          onToggle={() => setIsFilterPanelOpen((value) => !value)}
          onClear={handleClearFilter}
        />
        <div
          ref={tableRef}
          className={cn(
            "report-table-host",
            config.enableRowReorder ? "report-table-host-row-reorder" : undefined,
          )}
        />
      </div>
    </>
  );
}
