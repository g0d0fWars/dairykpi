import { format } from "date-fns";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DashboardFilters } from "@/features/dashboard-filters/types";
import { DashboardFiltersBar } from "./DashboardFiltersBar";

const filters: DashboardFilters = {
  farm: "Аршиновка",
  dateFrom: "2026-04-11",
  dateTo: "2026-04-14",
};

describe("DashboardFiltersBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-24T12:00:00+03:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders compact farm and period controls with selected values", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByRole("button", { name: /Ферма/ })).toHaveTextContent(
      "Аршиновка",
    );
    expect(screen.getByRole("button", { name: /Период/ })).toHaveTextContent(
      "11.04.2026 — 14.04.2026",
    );
  });

  it("opens farm and period popovers from the compact controls", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Ферма/ }));
    expect(screen.getByRole("menuitemradio", { name: "Сердобск" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Период/ }));
    expect(screen.getByRole("button", { name: "7 дней" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Применить" })).toBeInTheDocument();
  });

  it("keeps date inputs read-only without opening the native picker", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Период/ }));

    const dateFromInput = document.getElementById("date-from") as HTMLInputElement;
    const showPicker = vi.fn();
    dateFromInput.showPicker = showPicker;

    expect(fireEvent.keyDown(dateFromInput, { key: "1" })).toBe(false);
    expect(fireEvent.keyDown(dateFromInput, { key: "Enter" })).toBe(false);
    expect(fireEvent.keyDown(dateFromInput, { key: "Tab" })).toBe(true);
    expect(fireEvent.mouseDown(dateFromInput)).toBe(false);
    expect(showPicker).not.toHaveBeenCalled();
    expect(dateFromInput).toHaveAttribute("readonly");
    expect(dateFromInput).toHaveClass("cursor-default");
    expect(dateFromInput).not.toHaveClass("cursor-pointer");
    expect(screen.getByTestId("date-display-date-from")).toHaveTextContent("11.04.2026");
  });

  it("uses a pointer cursor for clickable filter buttons", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByRole("button", { name: /Ферма/ })).toHaveClass("cursor-pointer");
    expect(screen.getByRole("button", { name: /Период/ })).toHaveClass("cursor-pointer");
    expect(screen.getByRole("button", { name: "Экспорт" })).toHaveClass("cursor-pointer");
    expect(screen.getAllByRole("button")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: /Ферма/ }));

    expect(screen.getByRole("menuitemradio", { name: "Сердобск" })).toHaveClass(
      "cursor-pointer",
    );
  });

  it("calls onExport when the export button is clicked", () => {
    const onExport = vi.fn();

    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
        onExport={onExport}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Экспорт" }));

    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it("disables the export button while export data is unavailable", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
        onExport={() => undefined}
        isExportDisabled
      />,
    );

    expect(screen.getByRole("button", { name: "Экспорт" })).toBeDisabled();
  });

  it("limits both date pickers to today", () => {
    render(
      <DashboardFiltersBar
        filters={filters}
        onChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Период/ }));

    const today = format(new Date(), "yyyy-MM-dd");

    expect(document.getElementById("date-from")).toHaveAttribute("max", today);
    expect(document.getElementById("date-to")).toHaveAttribute("max", today);
  });

  it("disables calendar dates after today", () => {
    render(
      <DashboardFiltersBar
        filters={{
          ...filters,
          dateFrom: "2026-04-18",
          dateTo: "2026-04-24",
        }}
        onChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Период/ }));

    expect(screen.getByRole("button", { name: "25" })).toBeDisabled();
  });
});
