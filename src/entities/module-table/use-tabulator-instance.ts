import { type RefObject, useLayoutEffect, useRef } from "react";
import { loadDashboardTabulator } from "@/shared/lib/load-dashboard-tabulator";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createTabulatorOptions } from "./create-tabulator-options";
import { scrollTableToLatestColumn } from "./scroll-table-to-latest-column";
import type { TableFilterState } from "./table-filter";

type DashboardTabulatorConstructor = Awaited<ReturnType<typeof loadDashboardTabulator>>;
type TabulatorInstance = InstanceType<DashboardTabulatorConstructor>;
type TabulatorColumnIdentity = {
  field?: unknown;
  title?: unknown;
};
type TabulatorDataIdentity = Record<string, unknown>;

function shouldRecreateTabulator(
  previousConfig: ReportTableConfig | null,
  nextConfig: ReportTableConfig,
) {
  if (!previousConfig) {
    return true;
  }

  return previousConfig.tableId !== nextConfig.tableId;
}

function getColumnIdentity(column: TabulatorColumnIdentity) {
  return `${String(column.field ?? "")}\u0000${String(column.title ?? "")}`;
}

function shouldResetTabulatorColumns(
  previousColumns: readonly TabulatorColumnIdentity[] | null,
  nextColumns: readonly TabulatorColumnIdentity[],
) {
  if (!previousColumns || previousColumns.length !== nextColumns.length) {
    return true;
  }

  return previousColumns.some(
    (previousColumn, index) =>
      getColumnIdentity(previousColumn) !== getColumnIdentity(nextColumns[index] ?? {}),
  );
}

function getDataIdentity(row: TabulatorDataIdentity) {
  return JSON.stringify(
    Object.entries(row).sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey)),
  );
}

function shouldResetTabulatorData(
  previousData: readonly TabulatorDataIdentity[] | null,
  nextData: readonly TabulatorDataIdentity[],
) {
  if (!previousData || previousData.length !== nextData.length) {
    return true;
  }

  return previousData.some(
    (previousRow, index) => getDataIdentity(previousRow) !== getDataIdentity(nextData[index] ?? {}),
  );
}

export function useTabulatorInstance({
  config,
  isLoading,
  tableFilter,
  tableRef,
}: {
  config: ReportTableConfig;
  isLoading: boolean;
  tableFilter: TableFilterState;
  tableRef: RefObject<HTMLDivElement | null>;
}) {
  const instanceRef = useRef<TabulatorInstance | null>(null);
  const previousConfigRef = useRef<ReportTableConfig | null>(null);
  const previousColumnsRef = useRef<readonly TabulatorColumnIdentity[] | null>(null);
  const previousDataRef = useRef<readonly TabulatorDataIdentity[] | null>(null);
  const shouldScrollToLatestRef = useRef(false);

  useLayoutEffect(() => {
    let disposed = false;

    if (isLoading || !tableRef.current || config.rows.length === 0) {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      previousConfigRef.current = null;
      previousColumnsRef.current = null;
      previousDataRef.current = null;
      shouldScrollToLatestRef.current = false;
      return () => {
        disposed = true;
      };
    }

    const nextOptions = createTabulatorOptions(config, { tableFilter });
    const scrollToLatestAfterRender = () => {
      if (
        shouldScrollToLatestRef.current &&
        tableRef.current &&
        scrollTableToLatestColumn(tableRef.current)
      ) {
        shouldScrollToLatestRef.current = false;
      }
    };
    const scheduleScrollToLatestAfterRender = (remainingFrames = 12) => {
      requestAnimationFrame(() => {
        scrollToLatestAfterRender();

        if (shouldScrollToLatestRef.current && remainingFrames > 1) {
          scheduleScrollToLatestAfterRender(remainingFrames - 1);
        }
      });
    };

    if (!instanceRef.current || shouldRecreateTabulator(previousConfigRef.current, config)) {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      previousColumnsRef.current = null;
      previousDataRef.current = null;
      shouldScrollToLatestRef.current = true;

      void loadDashboardTabulator().then((Tabulator) => {
        if (disposed || !tableRef.current) {
          return;
        }

        instanceRef.current = new Tabulator(tableRef.current, nextOptions);
        instanceRef.current.on("renderComplete", () => scheduleScrollToLatestAfterRender());
        scheduleScrollToLatestAfterRender();
        previousConfigRef.current = config;
        previousColumnsRef.current = nextOptions.columns;
        previousDataRef.current = nextOptions.data;
      });
    } else {
      if (shouldResetTabulatorColumns(previousColumnsRef.current, nextOptions.columns)) {
        shouldScrollToLatestRef.current = true;
        instanceRef.current.setColumns(nextOptions.columns);
      }

      if (shouldResetTabulatorData(previousDataRef.current, nextOptions.data)) {
        instanceRef.current.setData(nextOptions.data);
      }

      if (shouldScrollToLatestRef.current) {
        scheduleScrollToLatestAfterRender();
      }

      previousConfigRef.current = config;
      previousColumnsRef.current = nextOptions.columns;
      previousDataRef.current = nextOptions.data;
    }

    return () => {
      disposed = true;
    };
  }, [config, isLoading, tableFilter, tableRef]);

  useLayoutEffect(() => {
    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      previousConfigRef.current = null;
      previousColumnsRef.current = null;
      previousDataRef.current = null;
      shouldScrollToLatestRef.current = false;
    };
  }, []);
}
