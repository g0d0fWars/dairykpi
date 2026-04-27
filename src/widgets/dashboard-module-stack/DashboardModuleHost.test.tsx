import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardModuleHost } from "./DashboardModuleHost";

const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const definition = {
  id: "placeholder",
  title: "Test",
  availability: "placeholder" as const,
  renderPlaceholder: () => <div>placeholder content</div>,
};

describe("DashboardModuleHost", () => {
  it("renders placeholder modules without querying", () => {
    render(
      <QueryClientProvider client={client}>
        <DashboardModuleHost
          definition={definition}
          filters={{
            farm: "Аршиновка",
            dateFrom: "2026-04-20",
            dateTo: "2026-04-22",
          }}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByText("placeholder content")).toBeInTheDocument();
  });
});
