import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { ModuleTable, shouldRecreateTabulator } from "./ModuleTable";

const tabulatorMock = vi.hoisted(() => {
  const instances: Array<{
    element: HTMLElement;
    destroy: () => void;
    setColumns: (columns: unknown) => void;
    setData: (data: unknown) => void;
  }> = [];

  const destroy = vi.fn(function (this: { element: HTMLElement }) {
    if (!(this.element.parentNode instanceof Element)) {
      throw new TypeError(
        "Failed to execute 'unobserve' on 'ResizeObserver': parameter 1 is not of type 'Element'.",
      );
    }
  });
  const setColumns = vi.fn();
  const setData = vi.fn();

  return {
    destroy,
    instances,
    setColumns,
    setData,
  };
});

vi.mock("tabulator-tables", () => ({
  TabulatorFull: class TabulatorMock {
    element: HTMLElement;
    destroy: () => void;
    setColumns: (columns: unknown) => void;
    setData: (data: unknown) => void;

    constructor(element: HTMLElement) {
      this.element = element;
      this.destroy = tabulatorMock.destroy.bind(this);
      this.setColumns = tabulatorMock.setColumns;
      this.setData = tabulatorMock.setData;
      tabulatorMock.instances.push(this);
    }
  },
}));

const config: ReportTableConfig = {
  persistenceId: "report-table-test",
  loadingCopy: "Загружаем таблицу...",
  emptyTitle: "Нет данных",
  columns: [
    { id: "label", title: "Показатели", kind: "label", frozen: true, widthPolicy: "label" },
    { id: "unit", title: "Ед.изм", kind: "unit", frozen: true, widthPolicy: "unit" },
    { id: "2026-04-11", title: "2026-04-11", kind: "value", align: "right", widthPolicy: "metric" },
  ],
  rows: [
    {
      id: "total",
      label: "Поголовье КРС-всего",
      unit: "гол",
      level: 0,
      tone: "section",
      values: { "2026-04-11": 9162 },
    },
    {
      id: "heifers",
      label: "Телки 0-2",
      unit: "гол",
      level: 1,
      tone: "default",
      values: { "2026-04-11": 696 },
    },
  ],
};

describe("ModuleTable", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    tabulatorMock.instances.length = 0;
    tabulatorMock.destroy.mockClear();
    tabulatorMock.setColumns.mockClear();
    tabulatorMock.setData.mockClear();
  });

  it("reuses the existing Tabulator instance when only the date range changes", () => {
    const labelColumn = config.columns[0];
    const unitColumn = config.columns[1];
    const totalRow = config.rows[0];

    if (!labelColumn || !unitColumn || !totalRow) {
      throw new Error("Expected base table config fixtures to be defined");
    }

    const nextConfig: ReportTableConfig = {
      ...config,
      columns: [
        labelColumn,
        unitColumn,
        { id: "2026-04-12", title: "2026-04-12", kind: "value", align: "right", widthPolicy: "metric" },
      ],
      rows: [
        {
          ...totalRow,
          values: { "2026-04-12": 9188 },
        },
      ],
    };

    expect(shouldRecreateTabulator(config, nextConfig)).toBe(false);
  });

  it("recreates the Tabulator instance when the persistence scope changes", () => {
    const nextConfig: ReportTableConfig = {
      ...config,
      persistenceId: "report-table-other-farm",
    };

    expect(shouldRecreateTabulator(config, nextConfig)).toBe(true);
  });

  it("renders section emphasis and child indentation in test mode", () => {
    render(<ModuleTable config={config} isLoading={false} />);

    expect(screen.getByText("Поголовье КРС-всего")).toHaveClass("font-semibold");
    expect(screen.getByText("Телки 0-2")).toHaveStyle({ paddingLeft: "18px" });
    expect(screen.getByText("696")).toBeInTheDocument();
  });

  it("destroys the Tabulator instance before its host element is detached", async () => {
    vi.stubEnv("MODE", "development");

    const { rerender } = render(<ModuleTable config={config} isLoading={false} />);

    await waitFor(() => {
      expect(tabulatorMock.instances).toHaveLength(1);
    });

    expect(tabulatorMock.instances[0]?.element.parentNode).toBeInstanceOf(Element);

    rerender(<ModuleTable config={config} isLoading={true} />);

    await waitFor(() => {
      expect(tabulatorMock.destroy).toHaveBeenCalledTimes(1);
    });
  });
});
