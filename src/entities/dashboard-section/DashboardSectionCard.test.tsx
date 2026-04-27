import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DashboardSectionCard } from "./DashboardSectionCard";

describe("DashboardSectionCard", () => {
  it("toggles a lazily-mounted chart panel and keeps section structure consistent", async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DashboardSectionCard
        title="Поголовье"
        chart={<p>Chart body</p>}
        table={<p>Table body</p>}
      />,
    );

    const button = screen.getByRole("button", { name: /График/i });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Chart body")).not.toBeInTheDocument();
    expect(container.querySelector("p.text-xs.text-slate-500")).not.toBeInTheDocument();
    expect(container.querySelector(".border-dashed.border-emerald-900\\/15")).not.toBeInTheDocument();

    await user.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Chart body")).toBeInTheDocument();
    expect(screen.getByText("Table body")).toBeInTheDocument();
  });
});
