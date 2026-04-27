import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardModuleStack } from "./DashboardModuleStack";

const filters = {
  farm: "Аршиновка",
  dateFrom: "2026-04-20",
  dateTo: "2026-04-22",
} as const;

const modules = [
  {
    id: "placeholder",
    title: "Test",
    availability: "placeholder" as const,
    renderPlaceholder: () => <div>placeholder content</div>,
  },
];

describe("DashboardModuleStack", () => {
  it("renders modules provided by the page", () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DashboardModuleStack filters={filters} modules={modules} />
      </QueryClientProvider>,
    );

    expect(screen.getByText("placeholder content")).toBeInTheDocument();
  });
});
