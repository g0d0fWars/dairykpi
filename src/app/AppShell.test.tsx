import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("renders the dashboard background layers and shell content", () => {
    render(
      <AppShell>
        <div>Inner dashboard</div>
      </AppShell>,
    );

    expect(screen.getByText("Inner dashboard")).toBeInTheDocument();
    expect(screen.getByTestId("app-shell")).toHaveClass("relative", "min-h-screen");
    expect(screen.getByTestId("app-shell-bg")).toBeInTheDocument();
  });
});
