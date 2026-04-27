import { useLayoutEffect, useRef } from "react";
import { CardDescription } from "@/components/ui/Card";
import { DASHBOARD_TABLE_PERSISTENCE } from "./tabulator-persistence";
import { createTabulatorOptions } from "./create-tabulator-options";
import {
  formatMetricValue,
  getIndent,
  getLabelToneClassName,
  getRowToneClassName,
} from "./formatters";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import "./module-table.css";

type ModuleTableProps = {
  config: ReportTableConfig;
  isLoading: boolean;
};

type TabulatorInstance = InstanceType<
  typeof import("tabulator-tables").TabulatorFull
>;

export function shouldRecreateTabulator(
  previousConfig: ReportTableConfig | null,
  nextConfig: ReportTableConfig,
) {
  if (!previousConfig) {
    return true;
  }

  return previousConfig.persistenceId !== nextConfig.persistenceId;
}

function shouldResetTabulatorColumns(
  previousConfig: ReportTableConfig | null,
  nextConfig: ReportTableConfig,
) {
  if (!previousConfig) {
    return true;
  }

  if (previousConfig.columns.length !== nextConfig.columns.length) {
    return true;
  }

  return previousConfig.columns.some((column, index) => {
    const nextColumn = nextConfig.columns[index];

    if (!nextColumn) {
      return true;
    }

    return (
      column.id !== nextColumn.id ||
      column.title !== nextColumn.title ||
      column.kind !== nextColumn.kind ||
      column.frozen !== nextColumn.frozen ||
      column.align !== nextColumn.align ||
      column.widthPolicy !== nextColumn.widthPolicy
    );
  });
}

export function ModuleTable({ config, isLoading }: ModuleTableProps) {
  const tableRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<TabulatorInstance | null>(null);
  const previousConfigRef = useRef<ReportTableConfig | null>(null);
  const metricColumns = config.columns.filter((column) => column.kind === "value");
  const indentSize = config.indentSize ?? 18;
  const isTestMode = import.meta.env.MODE === "test";
  const statusContent = isLoading ? (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      {config.loadingCopy}
    </div>
  ) : config.rows.length === 0 ? (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-900">
      <p className="font-medium">{config.emptyTitle ?? "Нет данных"}</p>
      {config.emptyDescription ? (
        <CardDescription className="mt-1 text-amber-900/80">
          {config.emptyDescription}
        </CardDescription>
      ) : null}
    </div>
  ) : null;

  useLayoutEffect(() => {
    if (isTestMode) {
      return;
    }

    let disposed = false;

    if (isLoading || !tableRef.current || config.rows.length === 0) {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      previousConfigRef.current = null;
      return () => {
        disposed = true;
      };
    }

    const nextOptions = createTabulatorOptions(config, DASHBOARD_TABLE_PERSISTENCE);

    if (
      !instanceRef.current ||
      shouldRecreateTabulator(previousConfigRef.current, config)
    ) {
      instanceRef.current?.destroy();
      instanceRef.current = null;

      void import("tabulator-tables").then(({ TabulatorFull }) => {
        if (disposed || !tableRef.current) {
          return;
        }

        instanceRef.current = new TabulatorFull(tableRef.current, nextOptions);
        previousConfigRef.current = config;
      });
    } else {
      if (shouldResetTabulatorColumns(previousConfigRef.current, config)) {
        instanceRef.current.setColumns(nextOptions.columns);
      }
      instanceRef.current.setData(nextOptions.data);
      previousConfigRef.current = config;
    }

    return () => {
      disposed = true;
    };
  }, [config, isLoading, isTestMode]);

  useLayoutEffect(() => {
    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
      previousConfigRef.current = null;
    };
  }, []);

  if (statusContent && isTestMode) {
    return statusContent;
  }

  if (isTestMode) {
    return (
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full border-collapse text-left text-[0.78rem]">
          <thead className="bg-slate-50 text-slate-950">
            <tr>
              {config.columns.map((column) => (
                <th key={column.id} className="border-b border-slate-200 px-2.5 py-2 font-bold">
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.rows.map((row) => (
              <tr key={row.id} className={getRowToneClassName(row.tone)}>
                <td className="border-b border-slate-100 px-2.5 py-1.5 align-top">
                  <span
                    className={getLabelToneClassName(row.tone)}
                    style={{ display: "inline-block", paddingLeft: getIndent(row.level, indentSize) }}
                  >
                    {row.label}
                  </span>
                </td>
                <td className="border-b border-slate-100 px-2.5 py-1.5 align-top">{row.unit}</td>
                {metricColumns.map((column) => (
                  <td
                    key={column.id}
                    className="border-b border-slate-100 px-2.5 py-1.5 text-right tabular-nums align-top"
                  >
                    {formatMetricValue(row.values[column.id])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      {statusContent}
      <div
        hidden={Boolean(statusContent)}
        className="rounded-xl border border-slate-200 bg-white p-1 shadow-inner shadow-slate-200/40"
      >
        <div ref={tableRef} className="report-table-host" />
      </div>
    </>
  );
}
